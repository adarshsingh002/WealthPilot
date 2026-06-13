import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  BarElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { RecommendationItem } from "../lib/types";

ChartJS.register(ArcElement, CategoryScale, LinearScale, Tooltip, Legend, BarElement);

interface ChartsPanelProps {
  recommendations: RecommendationItem[];
}

export default function ChartsPanel({ recommendations }: ChartsPanelProps) {
  const actionCounts = recommendations.reduce(
    (acc, item) => {
      acc[item.action] += 1;
      return acc;
    },
    { buy: 0, hold: 0, sell: 0 },
  );

  const classMap = recommendations.reduce<Record<string, number>>((acc, item) => {
    acc[item.asset_class] = (acc[item.asset_class] ?? 0) + 1;
    return acc;
  }, {});

  const actionChartData = {
    labels: ["Buy", "Hold", "Sell"],
    datasets: [
      {
        label: "Actions",
        data: [actionCounts.buy, actionCounts.hold, actionCounts.sell],
        backgroundColor: ["#10b981", "#f59e0b", "#f43f5e"],
      },
    ],
  };

  const classChartData = {
    labels: Object.keys(classMap),
    datasets: [
      {
        label: "Asset Count",
        data: Object.values(classMap),
        backgroundColor: ["#6366f1", "#06b6d4", "#10b981", "#eab308", "#f43f5e", "#94a3b8"],
      },
    ],
  };

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <article className="glass-card p-4">
        <h3 className="mb-3 text-lg font-semibold text-white">Recommendation Mix</h3>
        <div className="mx-auto max-w-[320px]">
          <Doughnut data={actionChartData} />
        </div>
      </article>
      <article className="glass-card p-4">
        <h3 className="mb-3 text-lg font-semibold text-white">Asset Class Distribution</h3>
        <Bar data={classChartData} />
      </article>
    </section>
  );
}
