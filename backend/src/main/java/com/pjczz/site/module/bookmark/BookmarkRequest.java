package com.pjczz.site.module.bookmark;

import jakarta.validation.constraints.NotBlank;

public record BookmarkRequest(
        @NotBlank(message = "网站名称不能为空") String title,
        @NotBlank(message = "网站链接不能为空") String url,
        String description,
        String icon,
        @NotBlank(message = "分类不能为空") String category,
        String tags,
        Integer sortOrder,
        Boolean pinned
) {}
