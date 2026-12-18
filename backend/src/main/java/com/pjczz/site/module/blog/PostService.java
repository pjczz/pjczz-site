package com.pjczz.site.module.blog;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PostService {

    private final PostRepository postRepository;

    public PostService(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    public List<Post> listPosts(String category, String tag, String keyword) {
        List<Post> all = postRepository.findAllByOrderByPinnedDescCreatedAtDesc();
        return all.stream()
                .filter(Post::isPublished)
                .filter(p -> category == null || category.isBlank() || category.equalsIgnoreCase(p.getCategory()))
                .filter(p -> {
                    if (tag == null || tag.isBlank()) return true;
                    if (p.getTags() == null) return false;
                    return Arrays.stream(p.getTags().split(","))
                            .map(String::trim)
                            .anyMatch(t -> t.equalsIgnoreCase(tag));
                })
                .filter(p -> {
                    if (keyword == null || keyword.isBlank()) return true;
                    String kw = keyword.toLowerCase();
                    return (p.getTitle() != null && p.getTitle().toLowerCase().contains(kw))
                            || (p.getSummary() != null && p.getSummary().toLowerCase().contains(kw))
                            || (p.getContent() != null && p.getContent().toLowerCase().contains(kw))
                            || (p.getTags() != null && p.getTags().toLowerCase().contains(kw));
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Post getByIdOrSlug(String idOrSlug, boolean incrementView) {
        Optional<Post> found = Optional.empty();
        if (idOrSlug.matches("\\d+")) {
            found = postRepository.findById(Long.parseLong(idOrSlug));
        }
        if (found.isEmpty()) {
            found = postRepository.findBySlug(idOrSlug);
        }
        Post post = found.orElseThrow(() -> new NoSuchElementException("文章不存在: " + idOrSlug));
        if (incrementView) {
            post.setViews(post.getViews() + 1);
            postRepository.save(post);
        }
        return post;
    }

    @Transactional
    public Post create(PostRequest req) {
        Post post = new Post();
        applyRequest(post, req);
        String slug = (req.slug() != null && !req.slug().isBlank())
                ? sanitizeSlug(req.slug())
                : generateSlug(req.title());
        if (postRepository.existsBySlug(slug)) {
            slug = slug + "-" + (System.currentTimeMillis() % 10000);
        }
        post.setSlug(slug);
        return postRepository.save(post);
    }

    @Transactional
    public Post update(Long id, PostRequest req) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("文章不存在: " + id));
        applyRequest(post, req);
        if (req.slug() != null && !req.slug().isBlank()) {
            String nextSlug = sanitizeSlug(req.slug());
            if (!nextSlug.equals(post.getSlug()) && !postRepository.existsBySlug(nextSlug)) {
                post.setSlug(nextSlug);
            }
        }
        return postRepository.save(post);
    }

    @Transactional
    public void delete(Long id) {
        if (!postRepository.existsById(id)) {
            throw new NoSuchElementException("文章不存在: " + id);
        }
        postRepository.deleteById(id);
    }

    public List<String> listCategories() {
        return postRepository.findAll().stream()
                .map(Post::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public List<String> listTags() {
        return postRepository.findAll().stream()
                .map(Post::getTags)
                .filter(Objects::nonNull)
                .flatMap(t -> Arrays.stream(t.split(",")))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    private void applyRequest(Post post, PostRequest req) {
        post.setTitle(req.title().trim());
        post.setContent(req.content());
        if (req.summary() != null && !req.summary().isBlank()) {
            post.setSummary(req.summary().trim());
        } else {
            String plain = req.content()
                    .replaceAll("```[\\s\\S]*?```", "")
                    .replaceAll("[#>*`\\[\\]()]", "")
                    .replaceAll("\\s+", " ")
                    .trim();
            post.setSummary(plain.length() > 140 ? plain.substring(0, 140) + "..." : plain);
        }
        post.setCategory((req.category() != null && !req.category().isBlank()) ? req.category().trim() : "未分类");
        post.setTags(req.tags() != null ? req.tags().trim() : "");
        post.setCoverImage(req.coverImage());
        if (req.published() != null) post.setPublished(req.published());
        if (req.pinned() != null) post.setPinned(req.pinned());
    }

    private String sanitizeSlug(String raw) {
        String s = raw.trim().toLowerCase().replaceAll("[^a-z0-9\\u4e00-\\u9fa5-]+", "-").replaceAll("^-|-$", "");
        return s.isBlank() ? "post-" + System.currentTimeMillis() : s;
    }

    private String generateSlug(String title) {
        String s = sanitizeSlug(title);
        return s.length() > 80 ? s.substring(0, 80) : s;
    }
}
