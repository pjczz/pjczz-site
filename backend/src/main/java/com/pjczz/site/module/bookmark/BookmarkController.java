package com.pjczz.site.module.bookmark;

import com.pjczz.site.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;

    public BookmarkController(BookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @GetMapping
    public ApiResponse<List<Bookmark>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword
    ) {
        return ApiResponse.ok(bookmarkService.list(category, keyword));
    }

    @PostMapping
    public ApiResponse<Bookmark> create(@Valid @RequestBody BookmarkRequest request) {
        return ApiResponse.ok(bookmarkService.create(request), "网站收藏成功");
    }

    @PutMapping("/{id}")
    public ApiResponse<Bookmark> update(@PathVariable Long id, @Valid @RequestBody BookmarkRequest request) {
        return ApiResponse.ok(bookmarkService.update(id, request), "网站信息已更新");
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        bookmarkService.delete(id);
        return ApiResponse.ok(null, "已移除收藏");
    }

    @PostMapping("/{id}/visit")
    public ApiResponse<Bookmark> visit(@PathVariable Long id) {
        return ApiResponse.ok(bookmarkService.recordVisit(id));
    }

    @GetMapping("/categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok(bookmarkService.listCategories());
    }
}
