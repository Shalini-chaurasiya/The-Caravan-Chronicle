import nodemailer from "nodemailer";

import Admin from "../models/Admin.js";
import Complaint from "../models/Complaint.js";
import Notification from "../models/Notification.js";
import SLASettings from "../models/SLASettings.js";
import Staff from "../models/Staff.js";
import getDepartmentFromComplaintType from "./getDepartmentFromComplaintType.js";

const HOUR_MS = 60 * 60 * 1000;

const getReference = (complaint) =>
  `CMP-${String(complaint._id).slice(-6).toUpperCase()}`;

const sendSlaEmail = async ({ to, subject, text }) => {
  if (!to || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_USER,
    to,
    subject,
    text,
  });
};

const createNotification = async ({
  eventKey,
  type,
  complaint,
  staff,
  title,
  detail,
}) => {
  const existing = await Notification.findOne({ eventKey }).select("_id").lean();
  if (existing) return false;

  await Notification.findOneAndUpdate(
    { eventKey },
    {
      $setOnInsert: {
        type,
        complaint: complaint._id,
        ...(staff ? { staff: staff._id } : {}),
        title,
        detail,
      },
    },
    { upsert: true, setDefaultsOnInsert: true }
  );
  return true;
};

export const syncSlaNotifications = async () => {
  const [complaints, settings] = await Promise.all([
    Complaint.find({
      status: { $in: ["Pending", "In Progress"] },
    })
      .select("_id complaintType createdAt assignedStaff")
      .populate("assignedStaff", "name email department role")
      .lean(),
    SLASettings.find({ status: "Active" })
      .select(
        "department defaultSLAHours warningBeforeHours autoEscalation escalationLevels emailNotifications systemNotifications"
      )
      .lean(),
  ]);

  const settingsByDepartment = new Map(
    settings.map((setting) => [
      setting.department.trim().toLowerCase(),
      setting,
    ])
  );
  const now = Date.now();

  for (const complaint of complaints) {
    const department = getDepartmentFromComplaintType(
      complaint.complaintType
    );
    const setting = settingsByDepartment.get(department.toLowerCase());
    if (!setting) continue;

    const reference = getReference(complaint);
    const elapsedMs = now - new Date(complaint.createdAt).getTime();
    const slaMs = setting.defaultSLAHours * HOUR_MS;
    const warningMs = (setting.warningBeforeHours || 0) * HOUR_MS;
    const warningDue = elapsedMs >= Math.max(0, slaMs - warningMs);
    const assignedStaff = complaint.assignedStaff;

    if (
      warningDue &&
      elapsedMs < slaMs &&
      setting.systemNotifications &&
      assignedStaff
    ) {
      const notificationCreated = await createNotification({
        eventKey: `complaint:${complaint._id}:sla-warning`,
        type: "sla_warning",
        complaint,
        staff: assignedStaff,
        title: "SLA warning",
        detail: `${reference} · Due within ${setting.warningBeforeHours} hour(s)`,
      });

      if (notificationCreated && setting.emailNotifications) {
        try {
          await sendSlaEmail({
            to: assignedStaff.email,
            subject: `SLA warning - ${reference}`,
            text: `${reference} for ${complaint.complaintType} is due soon. Please resolve it within ${setting.warningBeforeHours} hour(s).`,
          });
        } catch (error) {
          console.error("SLA warning email failed:", error.message);
        }
      }
    }

    if (!setting.autoEscalation) continue;

    const escalationLevels = [...(setting.escalationLevels || [])].sort(
      (a, b) => a.afterHours - b.afterHours
    );
    const triggeredLevels =
      escalationLevels.length > 0
        ? escalationLevels.filter(
            (level) => elapsedMs >= Number(level.afterHours) * HOUR_MS
          )
        : [{ level: 1, afterHours: setting.defaultSLAHours, escalateTo: "Admin" }];

    for (const level of triggeredLevels) {
      const target = level.escalateTo || "Admin";
      const levelKey = `complaint:${complaint._id}:sla-escalation:${level.level}:${target}`;

      if (target === "Admin") {
        const adminNotificationCreated =
          level.notifySystem !== false &&
          setting.systemNotifications
            ? await createNotification({
                eventKey: levelKey,
                type: "sla_escalation",
                complaint,
                title: "SLA escalated to Admin",
                detail: `${reference} · Unresolved after ${level.afterHours} hour(s)`,
              })
            : false;
        if (
          level.notifyEmail &&
          setting.emailNotifications &&
          (
            adminNotificationCreated ||
            !(await Notification.findOne({ eventKey: levelKey }).select("_id").lean())
          )
        ) {
          // If system notifications are disabled, still allow email escalation once.
          if (!(await Notification.findOne({ eventKey: levelKey }).select("_id").lean())) {
            await createNotification({
          eventKey: levelKey,
          type: "sla_escalation",
          complaint,
          title: "SLA escalated to Admin",
          detail: `${reference} · Unresolved after ${level.afterHours} hour(s)`,
            });
          }
          const admins = await Admin.find({ status: "Active" })
            .select("email")
            .lean();
          for (const admin of admins) {
            try {
              await sendSlaEmail({
                to: admin.email,
                subject: `SLA escalation - ${reference}`,
                text: `${reference} for ${complaint.complaintType} is unresolved after ${level.afterHours} hour(s). Please review it immediately.`,
              });
            } catch (error) {
              console.error("SLA escalation email failed:", error.message);
            }
          }
        }
      } else {
        const roleFilter =
          target === "Senior Staff"
            ? { role: "Senior Staff" }
            : { role: { $in: ["Department Officer", "Supervisor"] } };
        const recipients = await Staff.find({
          department,
          status: "Active",
          ...roleFilter,
        })
          .select("_id name email")
          .lean();

        for (const recipient of recipients) {
          const recipientNotificationCreated =
            level.notifySystem !== false &&
            setting.systemNotifications
              ? await createNotification({
                  eventKey: `${levelKey}:${recipient._id}`,
                  type: "sla_escalation",
                  complaint,
                  staff: recipient,
                  title: `SLA escalated to ${target}`,
                  detail: `${reference} · Unresolved after ${level.afterHours} hour(s)`,
                })
              : false;

          if (recipientNotificationCreated && level.notifyEmail && setting.emailNotifications) {
            try {
              await sendSlaEmail({
                to: recipient.email,
                subject: `SLA escalation - ${reference}`,
                text: `${reference} for ${complaint.complaintType} is unresolved after ${level.afterHours} hour(s). Please review it immediately.`,
              });
            } catch (error) {
              console.error("SLA escalation email failed:", error.message);
            }
          }
        }
      }
    }

    if (
      !escalationLevels.some((level) => level.escalateTo === "Admin") &&
      escalationLevels.length > 0 &&
      elapsedMs >= slaMs &&
      (setting.systemNotifications || setting.emailNotifications)
    ) {
      const fallbackKey =
        `complaint:${complaint._id}:sla-escalation:admin-deadline`;
      const fallbackCreated =
        setting.systemNotifications
          ? await createNotification({
              eventKey: fallbackKey,
              type: "sla_escalation",
              complaint,
              title: "SLA escalated to Admin",
              detail: `${reference} · Unresolved after ${setting.defaultSLAHours} hour(s)`,
            })
          : false;

      if (
        setting.emailNotifications &&
        (
          fallbackCreated ||
          !(await Notification.findOne({ eventKey: fallbackKey }).select("_id").lean())
        )
      ) {
        const admins = await Admin.find({ status: "Active" })
          .select("email")
          .lean();
        for (const admin of admins) {
          try {
            await sendSlaEmail({
              to: admin.email,
              subject: `SLA escalation - ${reference}`,
              text: `${reference} for ${complaint.complaintType} is unresolved after ${setting.defaultSLAHours} hour(s). Please review it immediately.`,
            });
          } catch (error) {
            console.error("SLA escalation email failed:", error.message);
          }
        }
      }
    }
  }
};

