"use client";

import { Post } from "@/services/posts";
import { useToggleLike } from "@/hooks/use-toggle-like";

interface Props {
  post: Post;
  inline?: boolean;
}

export function LikeButton({ post, inline = false }: Props) {
  const { mutate, isPending } = useToggleLike(post.id);

  function toggle() {
    if (isPending) return;

    mutate(!post.liked);
  }

  if (inline) {
    return (
      <button
        className={`like-btn ${post.liked ? "like-btn-active" : ""}`}
        onClick={toggle}
        disabled={isPending}
      >
        {post.liked ? "♥" : "♡"} {post.likes}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium">{post.title?.slice(0, 50)}</span>

      <button
        className={`like-btn ${post.liked ? "like-btn-active" : ""}`}
        onClick={toggle}
        disabled={isPending}
      >
        {post.liked ? "♥" : "♡"} {post.likes}
      </button>
    </div>
  );
}
