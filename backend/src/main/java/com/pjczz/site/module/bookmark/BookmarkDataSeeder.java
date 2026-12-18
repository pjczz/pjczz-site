package com.pjczz.site.module.bookmark;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class BookmarkDataSeeder implements CommandLineRunner {

    private final BookmarkRepository bookmarkRepository;

    public BookmarkDataSeeder(BookmarkRepository bookmarkRepository) {
        this.bookmarkRepository = bookmarkRepository;
    }

    @Override
    public void run(String... args) {
        if (bookmarkRepository.count() > 0) {
            return;
        }
        List<Bookmark> defaults = List.of(
                make("GitHub", "https://github.com", "全球最大的代码托管与开源协作平台", "开发常用", "git,开源,代码", true, 1),
                make("React 官方文档", "https://react.dev", "现代 React 19 官方中文与英文文档", "前端文档", "react,前端", true, 2),
                make("MDN Web Docs", "https://developer.mozilla.org", "最权威的 Web HTML/CSS/JS 技术参考", "前端文档", "mdn,web,css,js", false, 3),
                make("Spring Boot 文档", "https://spring.io/projects/spring-boot", "Java Spring Boot 官方文档与指南", "后端技术", "java,spring", false, 4),
                make("Tailwind CSS", "https://tailwindcss.com", "原子化 CSS 框架与速查文档", "前端文档", "css,ui", false, 5),
                make("Can I Use", "https://caniuse.com", "查询前端特性在各大浏览器的兼容性", "开发常用", "兼容性,css,js", false, 6),
                make("Excalidraw", "https://excalidraw.com", "手绘风格架构图与白板工具", "效率工具", "画图,白板", true, 7),
                make("Lucide Icons", "https://lucide.dev", "简洁清爽的开源 SVG 图标库", "设计资源", "图标,svg", false, 8),
                make("ChatGPT", "https://chatgpt.com", "OpenAI 对话与编程助手", "AI 工具", "ai,llm", true, 9),
                make("Claude", "https://claude.ai", "Anthropic 长上下文写作与编程助手", "AI 工具", "ai,llm", false, 10)
        );
        bookmarkRepository.saveAll(defaults);
    }

    private Bookmark make(String title, String url, String desc, String category, String tags, boolean pinned, int order) {
        Bookmark b = new Bookmark();
        b.setTitle(title);
        b.setUrl(url);
        b.setDescription(desc);
        b.setCategory(category);
        b.setTags(tags);
        b.setPinned(pinned);
        b.setSortOrder(order);
        String host = java.net.URI.create(url).getHost();
        b.setIcon("https://www.google.com/s2/favicons?sz=64&domain=" + host);
        return b;
    }
}
