import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createThread } from "../services/threads.service";

export default function CreateThreadForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createThread,
    onSuccess: () => {
      // Mark the cached list stale so ThreadList refetches and shows the new thread.
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      setTitle("");
      setBody("");
    },
    onError: (error) => {
      console.error("Create thread failed:", error);
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    if (mutation.isPending) return; // guard against fast double-submits
    mutation.mutate({ title, body });
  }

  const errorMessage =
    mutation.error?.response?.data?.error ||
    mutation.error?.response?.data?.message ||
    mutation.error?.message;

  return (
    <form className="form" onSubmit={handleSubmit}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="What's on your mind?"
      />
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Posting…" : "Post thread"}
      </button>
      {mutation.isError && <p className="err">{errorMessage}</p>}
    </form>
  );
}
