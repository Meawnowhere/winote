import NotebookCustomizer from "@/components/customize/NotebookCustomizer";

export const metadata = {
  title: "Build Your Own Notebook | Winote",
  description:
    "Customize your own notebook — pick the size, cover color, finish, and page style, then see it come together live.",
};

export default function CustomizeNotebookPage() {
  return <NotebookCustomizer />;
}
