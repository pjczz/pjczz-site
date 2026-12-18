package com.pjczz.site.module.bookmark;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;

    public BookmarkService(BookmarkRepository bookmarkRepository) {
        this.bookmarkRepository = bookmarkRepository;
    }

    public List<Bookmark> list(String category, String keyword) {
        return bookmarkRepository.findAllByOrderByPinnedDescSortOrderAscCreatedAtDesc().stream()
                .filter(b -> category == null || category.isBlank() || category.equalsIgnoreCase(b.getCategory()))
                .filter(b -> {
                    if (keyword == null || keyword.isBlank()) return true;
                    String kw = keyword.toLowerCase();
                    return (b.getTitle() != null && b.getTitle().toLowerCase().contains(kw))
                            || (b.getDescription() != null && b.getDescription().toLowerCase().contains(kw))
                            || (b.getUrl() != null && b.getUrl().toLowerCase().contains(kw))
                            || (b.getTags() != null && b.getTags().toLowerCase().contains(kw));
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Bookmark create(BookmarkRequest req) {
        Bookmark b = new Bookmark();
        applyRequest(b, req);
        return bookmarkRepository.save(b);
    }

    @Transactional
    public Bookmark update(Long id, BookmarkRequest req) {
        Bookmark b = bookmarkRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("收藏网站不存在: " + id));
        applyRequest(b, req);
        return bookmarkRepository.save(b);
    }

    @Transactional
    public void delete(Long id) {
        if (!bookmarkRepository.existsById(id)) {
            throw new NoSuchElementException("收藏网站不存在: " + id);
        }
        bookmarkRepository.deleteById(id);
    }

    @Transactional
    public Bookmark recordVisit(Long id) {
        Bookmark b = bookmarkRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("收藏网站不存在: " + id));
        b.setClickCount(b.getClickCount() + 1);
        return bookmarkRepository.save(b);
    }

    public List<String> listCategories() {
        return bookmarkRepository.findAll().stream()
                .map(Bookmark::getCategory)
                .filter(c -> c != null && !c.isBlank())
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    private void applyRequest(Bookmark b, BookmarkRequest req) {
        b.setTitle(req.title().trim());
        String normalizedUrl = normalizeUrl(req.url());
        b.setUrl(normalizedUrl);
        b.setDescription(req.description() != null ? req.description().trim() : "");
        b.setCategory(req.category().trim());
        b.setTags(req.tags() != null ? req.tags().trim() : "");
        if (req.icon() != null && !req.icon().isBlank()) {
            b.setIcon(req.icon().trim());
        } else {
            b.setIcon(resolveDefaultFavicon(normalizedUrl));
        }
        if (req.sortOrder() != null) b.setSortOrder(req.sortOrder());
        if (req.pinned() != null) b.setPinned(req.pinned());
    }

    private String normalizeUrl(String raw) {
        String url = raw.trim();
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
        }
        return url;
    }

    private String resolveDefaultFavicon(String url) {
        try {
            URI uri = URI.create(url);
            if (uri.getHost() != null) {
                return "https://www.google.com/s2/favicons?sz=64&domain=" + uri.getHost();
            }
        } catch (Exception ignored) {
        }
        return "";
    }
}
