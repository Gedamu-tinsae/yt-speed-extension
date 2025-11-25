function setVideoSpeed() {
    const videoElements = document.getElementsByTagName('video');
    for (const video of videoElements) {
        if (video.playbackRate !== 1.5) {
            video.playbackRate = 1.5;
        }
    }
}

// Run when page loads
setVideoSpeed();

// Create observer to handle dynamically loaded videos
const observer = new MutationObserver(() => {
    setVideoSpeed();
});

// Start observing the document with the configured parameters
observer.observe(document.body, { 
    childList: true,
    subtree: true
});