import { ProjectIcon } from "@/components/shared/PortfolioIcons";
import styles from "../Admin.module.css";
import { createServerSupabase } from "@/lib/supabase/server";

interface P {
  id: string;
  name: string;
  tagline: string | null;
  category: string;
  featured: boolean;
}

export default async function AdminProjectsPage() {
  const supabase = await createServerSupabase();
  const { data } = supabase
    ? await supabase.from("projects").select("id,name,tagline,category,featured").order("sort_order")
    : { data: [] as P[] };
  const projects = (data ?? []) as P[];

  return (
    <div className={styles.collection}>
      <h1 className="text-2xl font-semibold">Projects</h1>
      <p className="mt-1 text-os-muted">
        {projects.length} database entries. The public portfolio also includes curated projects.
      </p>
      <div className={styles.table}>
        <table aria-label="Portfolio projects" className="w-full text-sm">
          <thead className="bg-white/5 text-left text-os-muted">
            <tr>
              <th className="px-4 py-2 font-medium">Name</th>
              <th className="px-4 py-2 font-medium">Tagline</th>
              <th className="px-4 py-2 font-medium">Category</th>
              <th className="px-4 py-2 font-medium">Featured</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-t border-white/8">
                <td className="px-4 py-2 font-medium">
                  <span className="inline-flex items-center gap-2"><ProjectIcon id={p.id} size={18} />{p.name}</span>
                </td>
                <td className="px-4 py-2 text-os-muted">{p.tagline}</td>
                <td className="px-4 py-2">{p.category}</td>
                <td className="px-4 py-2">{p.featured ? "★" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
