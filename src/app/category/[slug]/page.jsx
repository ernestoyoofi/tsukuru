import ListArticle from "@/components/section/ListArticle";
import GenerateMetadata from "@/lib/metadata";
import {
  Fn_GetListArticleCard,
  Fn_GetListCategories,
} from "@/lib/posts/globals";

export default async function Page_ListArticle_ByCategory({ params }) {
  const { slug } = await params;
  const getLists = await Fn_GetListArticleCard({
    filter_by: "category",
    filter_value: String(slug),
  });
  const categories = await Fn_GetListCategories();

  return (
    <ListArticle
      data={getLists}
      categories={categories}
      activeCategory={String(slug)}
      tag="category"
      heading={String(slug)}
      nongrid={true}
    />
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;

  const joiningMetaConfig = await GenerateMetadata({
    title: `Category: ${slug}`,
    description: `Category: ${slug}`,
    path_canonical: `/category/${slug}`,
  });
  return joiningMetaConfig;
}

export async function generateStaticParams() {
  const categories = await Fn_GetListCategories();
  if (!categories[0]) {
    return [{ slug: "no-generate" }];
  }
  return categories.map((c) => ({ slug: c.name }));
}
