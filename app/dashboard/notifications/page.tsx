import ModulePage from "@/components/dashboard/ModulePage";

export default function NotificationsPage() {
  return (
    <ModulePage
      badge="Notifications & Alerts"
      title="Reminders, Alerts, and Motivation"
      description="This module sends motivational messages, reminder alerts, milestone notifications, and awareness updates to support users consistently."
      stats={[
        {
          title: "Unread",
          value: "18",
          icon: "🔔",
          note: "Unread notifications",
        },
        {
          title: "Reminders",
          value: "42",
          icon: "⏰",
          note: "Active user reminders",
        },
        {
          title: "Devices",
          value: "210",
          icon: "📱",
          note: "Active device tokens",
        },
        {
          title: "Milestone Alerts",
          value: "36",
          icon: "🏆",
          note: "Milestone messages sent",
        },
      ]}
      features={[
        {
          title: "Motivational Messages",
          icon: "💙",
          description:
            "Users can receive supportive messages that encourage them to continue their recovery journey.",
        },
        {
          title: "Recovery Reminders",
          icon: "⏰",
          description:
            "The system can remind users to log mood, check goals, attend sessions, or practice healthy habits.",
        },
        {
          title: "Awareness Alerts",
          icon: "📢",
          description:
            "Admins can notify users about new campaigns, educational content, and addiction prevention information.",
        },
        {
          title: "Milestone Notifications",
          icon: "🏆",
          description:
            "Users can be notified when they reach important recovery achievements and sobriety milestones.",
        },
      ]}
    />
  );
}