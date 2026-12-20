export function observeLayoutChrome(headerSelector, footerSelector) {
    const root = document.documentElement;
    const header = headerSelector ? document.querySelector(headerSelector) : null;
    const footer = footerSelector ? document.querySelector(footerSelector) : null;

    const update = () => {
        const headerH = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
        const footerH = footer ? Math.ceil(footer.getBoundingClientRect().height) : 0;
        root.style.setProperty('--header-height', `${headerH}px`);
        root.style.setProperty('--footer-height', `${footerH}px`);
    };

    update();

    const observer = new ResizeObserver(update);
    if (header) observer.observe(header);
    if (footer) observer.observe(footer);

    return {
        dispose() {
            observer.disconnect();
        }
    };
}