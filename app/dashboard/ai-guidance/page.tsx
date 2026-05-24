import ModulePage from "@/components/dashboard/ModulePage";

export default function AiGuidancePage() {
  return (
    <ModulePage
      badge="AI Recovery Guidance"
      title="AI-Based Recovery Guidance"
      description="This module provides personalized recovery support, coping techniques, motivational prompts, and safe recommendations based on user behavior and recovery stage."
      stats={[
        {
          title: "AI Sessions",
          value: "128",
          icon: "🤖",
          note: "Total user guidance sessions",
        },
        {
          title: "Active Sessions",
          value: "34",
          icon: "💬",
          note: "Currently active recovery conversations",
        },
        {
          title: "High Risk Alerts",
          value: "7",
          icon: "⚠️",
          note: "Sessions needing counselor attention",
        },
        {
          title: "Messages",
          value: "1,920",
          icon: "📨",
          note: "AI recovery messages exchanged",
        },
      ]}
      features={[
        {
          title: "Personalized Coping Techniques",
          icon: "🧘",
          description:
            "The AI assistant can suggest breathing exercises, distraction techniques, self-reflection questions, and recovery actions depending on the user situation.",
        },
        {
          title: "Motivational Recovery Support",
          icon: "💙",
          description:
            "Users can receive daily encouragement, relapse prevention tips, and positive reminders to help them continue their recovery journey.",
        },
        {
          title: "Risk Detection",
          icon: "🛡️",
          description:
            "The system can help detect high-risk conversations and flag cases that may require human support or professional intervention.",
        },
        {
          title: "Recovery Recommendations",
          icon: "📌",
          description:
            "Based on mood logs, triggers, goals, and milestones, the AI module can recommend better recovery habits and next steps.",
        },
      ]}
    />
  );
}