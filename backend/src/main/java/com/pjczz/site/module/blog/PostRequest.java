package com.pjczz.site.module.blog;

import jakarta.validation.constraints.NotBlank;

public record PostRequest(
        String slug,
        @NotBlank(message = "标题不能为空") String title,
        String summary,
        @NotBlank(message = "内容不能为空") String content,
        String category,
        String tags,
        String coverImage,
        Boolean published,
        Boolean pinned
) {}
