package com.pjczz.site.module.blog;

import com.pjczz.site.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    @GetMapping
    public ApiResponse<List<Post>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String tag,
            @RequestParam(required = false) String keyword
    ) {
        return ApiResponse.ok(postService.listPosts(category, tag, keyword));
    }

    @GetMapping("/{idOrSlug}")
    public ApiResponse<Post> detail(
            @PathVariable String idOrSlug,
            @RequestParam(defaultValue = "true") boolean view
    ) {
        return ApiResponse.ok(postService.getByIdOrSlug(idOrSlug, view));
    }

    @PostMapping
    public ApiResponse<Post> create(@Valid @RequestBody PostRequest request) {
        return ApiResponse.ok(postService.create(request), "文章发布成功");
    }

    @PutMapping("/{id}")
    public ApiResponse<Post> update(@PathVariable Long id, @Valid @RequestBody PostRequest request) {
        return ApiResponse.ok(postService.update(id, request), "文章更新成功");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        postService.delete(id);
        return ApiResponse.ok(null, "文章已删除");
    }

    @GetMapping("/categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok(postService.listCategories());
    }

    @GetMapping("/tags")
    public ApiResponse<List<String>> tags() {
        return ApiResponse.ok(postService.listTags());
    }
}
