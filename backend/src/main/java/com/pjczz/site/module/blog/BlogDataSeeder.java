package com.pjczz.site.module.blog;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.time.Instant;
import java.util.List;

@Component
public class BlogDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(BlogDataSeeder.class);

    private final PostRepository postRepository;
    private final ObjectMapper objectMapper;

    public BlogDataSeeder(PostRepository postRepository, ObjectMapper objectMapper) {
        this.postRepository = postRepository;
        this.objectMapper = objectMapper;
    }

    private record SeedPost(
            String slug,
            String title,
            String summary,
            String content,
            String category,
            String tags,
            boolean pinned,
            String createdAt
    ) {}

    @Override
    public void run(String... args) {
        if (postRepository.count() > 0) {
            return;
        }
        try {
            ClassPathResource resource = new ClassPathResource("seed/migrated-posts.json");
            if (!resource.exists()) {
                log.warn("Seed file seed/migrated-posts.json not found");
                return;
            }
            try (InputStream is = resource.getInputStream()) {
                List<SeedPost> seeds = objectMapper.readValue(is, new TypeReference<>() {});
                for (SeedPost s : seeds) {
                    if (postRepository.existsBySlug(s.slug())) continue;
                    Post post = new Post();
                    post.setSlug(s.slug());
                    post.setTitle(s.title());
                    post.setSummary(s.summary());
                    post.setContent(s.content());
                    post.setCategory(s.category());
                    post.setTags(s.tags());
                    post.setPinned(s.pinned());
                    post.setPublished(true);
                    Instant created = s.createdAt() != null ? Instant.parse(s.createdAt()) : Instant.now();
                    post.setCreatedAt(created);
                    post.setUpdatedAt(created);
                    postRepository.save(post);
                }
                log.info("Migrated {} blog posts from old server seed.", seeds.size());
            }
        } catch (Exception e) {
            log.error("Failed to seed migrated blog posts", e);
        }
    }
}
