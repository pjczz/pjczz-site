package com.pjczz.site.module.blog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {
    Optional<Post> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Post> findAllByOrderByPinnedDescCreatedAtDesc();

    @Query("SELECT COALESCE(SUM(p.views), 0) FROM Post p")
    long sumTotalViews();
}
