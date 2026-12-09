import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogCard from "@/components/blog/BlogCard";
import LocalizedPageHero from "@/components/LocalizedPageHero";
import { TranslatedMessage } from "@/components/TranslatedMessage";
import prisma from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Travel Guides & Umrah Advice",
  description:
    "Explore practical Umrah, Makkah, Madinah, Saudi Arabia and UAE travel guides from Nexora Journeys. Plan your journey with clear, helpful travel advice.",
  alternates: { canonical: "/blogs" },
  openGraph: {
    type: "website",
    url: "/blogs",
    title: "Travel Guides & Umrah Advice | Nexora Journeys",
    description: "Practical travel advice and destination guides from Nexora Journeys.",
  },
};

async function BlogIndexContent() {
  await io();
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      title: true,
      slug: true,
      excerpt: true,
      coverImage: true,
      category: true,
      author: true,
      publishedAt: true,
      content: true,
    },
  });

  return (
    <div className="mx-auto max-w-[1560px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <h2 className="text-xl font-bold text-zinc-900">
            <TranslatedMessage namespace="pages.blogs" messageKey="emptyTitle" />
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-zinc-600">
            <TranslatedMessage namespace="pages.blogs" messageKey="emptySub" />
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => <BlogCard key={post.slug} post={post} />)}
        </div>
      )}
    </div>
  );
}

export default function BlogsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f9fa] font-sans text-zinc-900">
      <Header />
      <main className="flex-1">
        <LocalizedPageHero namespace="pages.blogs" variant="radial" />
        <Suspense fallback={<div className="mx-auto max-w-[1560px] px-4 py-16 text-center text-sm text-zinc-500"><TranslatedMessage namespace="pages.blogs" messageKey="loading" /></div>}>
          <BlogIndexContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
