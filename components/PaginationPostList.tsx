"use client";

import { useState, useEffect } from "react";
import { postsService } from "@/services/posts";
import { PostCards } from "./PostCards";
import { SkeletonCards } from "./SkeletonCard";
import { useQueryClient } from "@tanstack/react-query";
import { usePostsPagination } from "@/hooks/use-posts-pagination";

export function PaginationPostList() {
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();

  const { data, isPending, isPlaceholderData, isFetching } = usePostsPagination(
    { page },
  );

  const hasNextPage = data?.hasNextPage ?? false;

  // Prefetch dữ liệu trang tiếp theo
  useEffect(() => {
    if (!hasNextPage) return;

    queryClient.prefetchQuery({
      queryKey: ["posts", "pagination", page + 1],
      queryFn: () => postsService.getByPage(page + 1),
    });
  }, [page, queryClient, hasNextPage]);

  if (isPending) {
    return <SkeletonCards />;
  }

  return (
    <div>
      <div
        className={`transition-opacity ${
          isPlaceholderData ? "opacity-50" : "opacity-100"
        }`}
      >
        <PostCards posts={data?.data ?? []} />
      </div>

      <div className="pagination">
        <button
          className="btn-ghost"
          onClick={() => {
            setPage((p) => Math.max(1, p - 1));
          }}
          disabled={page === 1 || isPlaceholderData}
        >
          ← Trước
        </button>

        <span className="page-indicator">Trang {page}</span>

        {isFetching && <span className="fetching-badge">Đang tải...</span>}

        <button
          className="btn-ghost"
          onClick={() => {
            setPage((p) => p + 1);
          }}
          disabled={!hasNextPage || isPlaceholderData}
        >
          Sau →
        </button>
      </div>
    </div>
  );
}
