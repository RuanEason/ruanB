"use client"

import { useEffect } from "react"

export function PostViewTracker({ postId }: { postId: number }) {
  useEffect(() => {
    void fetch(`/api/views/post/${postId}`, {
      method: "POST",
      keepalive: true,
    })
  }, [postId])

  return null
}
