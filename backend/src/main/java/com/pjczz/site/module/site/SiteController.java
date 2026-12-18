package com.pjczz.site.module.site;

import com.pjczz.site.common.ApiResponse;
import com.pjczz.site.module.blog.Post;
import com.pjczz.site.module.blog.PostRepository;
import com.pjczz.site.module.bookmark.Bookmark;
import com.pjczz.site.module.bookmark.BookmarkRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SiteController {

    private final PostRepository postRepository;
    private final BookmarkRepository bookmarkRepository;

    public SiteController(PostRepository postRepository, BookmarkRepository bookmarkRepository) {
        this.postRepository = postRepository;
        this.bookmarkRepository = bookmarkRepository;
    }

    @GetMapping("/health")
    public ApiResponse<Map<String, Object>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "service", "pjczz-site-backend"));
    }

    @GetMapping("/site/overview")
    public ApiResponse<Map<String, Object>> overview() {
        List<Post> posts = postRepository.findAllByOrderByPinnedDescCreatedAtDesc();
        List<Bookmark> bookmarks = bookmarkRepository.findAllByOrderByPinnedDescSortOrderAscCreatedAtDesc();

        return ApiResponse.ok(Map.of(
                "siteName", "Pjczz 的个人空间",
                "tagline", "多写文档，愿随心所欲 · 博客 / 导航 / 工具箱",
                "stats", Map.of(
                        "postCount", posts.size(),
                        "bookmarkCount", bookmarks.size(),
                        "totalViews", postRepository.sumTotalViews(),
                        "toolCount", 8
                ),
                "recentPosts", posts.stream().limit(4).toList(),
                "featuredBookmarks", bookmarks.stream().limit(8).toList()
        ));
    }
}
