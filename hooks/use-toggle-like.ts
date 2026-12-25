import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postsService, Post, PaginatedPosts } from "@/services/posts";

export function useToggleLike(postId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (liked: boolean) => postsService.toggleLike(postId, liked),

    // 1. Cập nhật giao diện ngay lập tức
    onMutate: async (liked) => {
      // Hủy các request đang chạy để tránh ghi đè dữ liệu optimistic
      await queryClient.cancelQueries({
        queryKey: ["posts"],
      });

      // Lưu lại dữ liệu cũ để rollback nếu API lỗi
      const previousQueries = queryClient.getQueriesData({
        queryKey: ["posts"],
      });

      // Hàm cập nhật trạng thái Like của một Post
      const applyUpdate = (post: Post): Post =>
        post.id === postId
          ? {
              ...post,
              liked,
              likes: post.likes + (liked ? 1 : -1),
            }
          : post;

      // Cập nhật tất cả cache liên quan đến posts
      queryClient.setQueriesData<PaginatedPosts>(
        { queryKey: ["posts"] },
        (oldData) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            data: oldData.data.map(applyUpdate),
          };
        },
      );

      // Trả về dữ liệu cũ để sử dụng khi rollback
      return { previousQueries };
    },

    // 2. Nếu API thất bại: khôi phục dữ liệu cũ
    onError: (_error, _liked, context) => {
      context?.previousQueries.forEach(([queryKey, oldData]) => {
        queryClient.setQueryData(queryKey, oldData);
      });
    },

    // 3. Khi mutation kết thúc: đồng bộ lại dữ liệu từ server
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });
    },
  });
}
