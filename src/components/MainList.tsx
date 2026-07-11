"use client";

import Link from "next/link";
import { useState } from "react";

export interface PostListItem {
  id: number;
  title: string;
  content: string | null;
  createdAtISO: string;
}

export interface ResourceListItem {
  name: string;
  href: string;
}

export interface NavigationLinkListItem {
  id: number;
  title: string;
  url: string;
  description: string | null;
}

type MainListTab = "passage" | "resource" | "navigation";

interface TabButtonProps {
  id: MainListTab;
  label: string;
  activeTab: MainListTab;
  onClick: (id: MainListTab) => void;
}

interface MainListProps {
  posts: PostListItem[];
  resources: ResourceListItem[];
  navigationLinks: NavigationLinkListItem[];
}

const TabButton = ({ id, label, activeTab, onClick }: TabButtonProps) => {
  const isActive = activeTab === id;

  return (
    <div
      onClick={() => onClick(id)}
      className="group relative flex h-full cursor-pointer items-center px-4 text-gray-500 transition-colors hover:text-black md:px-6"
    >
      <span className={`transition-colors ${isActive ? "font-medium text-black" : ""}`}>
        {label}
      </span>
      <span
        className={`absolute bottom-0 left-0 h-[2px] bg-gray-800 transition-all duration-300 ease-in-out ${
          isActive ? "w-full" : "w-0 group-hover:w-full"
        }`}
      />
    </div>
  );
};

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export default function MainList({ posts, resources, navigationLinks }: MainListProps) {
  const [tab, setTab] = useState<MainListTab>("passage");

  return (
    <div className="mx-auto flex min-h-screen w-full flex-col bg-white shadow-[15px_0_25px_-5px_rgba(0,0,0,0.03),-15px_0_25px_-5px_rgba(0,0,0,0.03)] md:w-[80%]">
      <div className="flex h-16 w-full items-center justify-center border-b border-gray-100 px-4 text-lg">
        <TabButton id="passage" label={"\u6587\u7ae0"} activeTab={tab} onClick={setTab} />
        <TabButton id="resource" label={"\u8d44\u6e90"} activeTab={tab} onClick={setTab} />
        <TabButton id="navigation" label={"\u5bfc\u822a\u9875"} activeTab={tab} onClick={setTab} />
      </div>

      <div>
        {tab === "passage" ? (
          <div className="animate-in fade-in duration-500">
            {posts.length === 0 ? (
              <div className="flex justify-center bg-white p-30">
                {"\u6682\u65f6\u6ca1\u6709\u4efb\u4f55\u6587\u7ae0"}
              </div>
            ) : (
              <ul className="w-full divide-y divide-gray-100 bg-white">
                {posts.map((post) => (
                  <li key={post.id} className="w-full">
                    <Link
                      href={`/posts/${post.id}`}
                      className="block px-6 py-5 transition-colors hover:bg-gray-50"
                    >
                      <div className="text-lg font-medium text-slate-900">{post.title}</div>
                      {post.content ? (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-500">{post.content}</p>
                      ) : null}
                      <p className="mt-3 text-xs text-slate-400">{formatDate(post.createdAtISO)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {tab === "resource" ? (
          <div className="animate-in fade-in duration-500">
            {resources.length === 0 ? (
              <div className="flex justify-center bg-white p-20 text-slate-500">
                {"\u6682\u65f6\u6ca1\u6709\u8d44\u6e90\u6587\u4ef6"}
              </div>
            ) : (
              <ul className="w-full divide-y divide-gray-100 bg-white">
                {resources.map((resource) => (
                  <li key={resource.href} className="w-full border-b border-gray-200">
                    <a
                      href={resource.href}
                      target="_blank"
                      rel="noreferrer"
                      className="block px-6 py-5 transition-colors hover:bg-gray-50"
                    >
                      <div className="text-lg font-medium text-slate-900">{resource.name}</div>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}

        {tab === "navigation" ? (
          <div className="animate-in fade-in duration-500">
            {navigationLinks.length === 0 ? (
              <div className="flex justify-center bg-white p-20 text-slate-500">
                {"\u5bfc\u822a\u9875\u6682\u672a\u914d\u7f6e\u5185\u5bb9"}
              </div>
            ) : (
              <ul className="grid w-full gap-3 bg-white p-6 md:grid-cols-2">
                {navigationLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-lg border border-gray-100 px-5 py-4 transition-colors hover:border-gray-200 hover:bg-gray-50"
                    >
                      <div className="text-lg font-medium text-slate-900">{link.title}</div>
                      {link.description ? (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                          {link.description}
                        </p>
                      ) : null}
                      <p className="mt-3 truncate text-xs text-slate-400">{link.url}</p>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
