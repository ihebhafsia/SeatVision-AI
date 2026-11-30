import { StadiumExperience } from "@/components/stadium-experience";

export default function StadiumPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Interactive Bernabéu Explorer · Phases 03–05</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Explore the Bernabéu</h1>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground sm:text-base">
          Switch between the accessible 2D section map and simplified 3D model. Both views use
          database section IDs and clearly distinguish illustrative geometry from verified survey data.
        </p>
      </div>
      <StadiumExperience />
    </div>
  );
}
