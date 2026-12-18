package com.pjczz.site.module.bookmark;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findAllByOrderByPinnedDescSortOrderAscCreatedAtDesc();
}
