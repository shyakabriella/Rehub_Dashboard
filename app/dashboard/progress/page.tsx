import ModulePage from "@/components/dashboard/ModulePage";

export default function ProgressPage() {
  return (
    <ModulePage
      badge="Progress Tracking"
      title="Recovery Progress Tracking"
      description="This module helps users track sobriety milestones, recovery goals, trigger behavior, habits, and personal development over time."
      stats={[
        {
          title: "Sober Days",
          value: "42",
          icon: "🏆",
          note: "Current recovery streak",
        },
        {
          title: "Milestones",
          value: "6",
          icon: "🎯",
          note: "Achieved sobriety milestones",
        },
        {
          title: "Goals",
          value: "14",
          icon: "✅",
          note: "Recovery goals created",
        },
        {
          title: "Progress",
          value: "68%",
          icon: "📈",
          note: "Average goal completion",
        },
      ]}
      features={[
        {
          title: "Sobriety Milestones",
          icon: "🏆",
          description:
            "Users can track important recovery milestones such as 7 days, 30 days, 90 days, and one year sober.",
        },
        {
          title: "Recovery Goals",
          icon: "🎯",
          description:
            "Users can create goals, set target dates, update progress, and celebrate completed recovery achievements.",
        },
        {
          title: "Trigger Monitoring",
          icon: "⚠️",
          description:
            "The system helps users record triggers, intensity levels, outcomes, and common relapse patterns.",
        },
        {
          title: "Behavior Analytics",
          icon: "📊",
          description:
            "Progress data can be analyzed to show patterns in mood, cravings, stress, triggers, and recovery improvement.",
        },
      ]}
    />
  );
}