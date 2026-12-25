import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type CreatePostInput, postsService } from "@/services/posts";
import { error } from "console";

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePostInput) => postsService.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      console.log("Tạo thành công, ID mới là:", data.id);
    },
    onError: (error) => {
      console.log("Lỗi", error.message);
    },
    onSettled: () => {
      console.log("Mutation hoàn tất");
    },
  });
}
