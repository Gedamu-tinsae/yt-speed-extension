// Default speed and enabled state - will be updated from storage if available
let currentSpeed = 1.5;
let isEnabled = true;

// Function to get settings from storage
async function getSettings() {
    return new Promise((resolve) => {
        chrome.storage.sync.get(['speed', 'isEnabled'], function(result) {
            currentSpeed = result.speed || 1.5;
            isEnabled = result.isEnabled !== undefined ? result.isEnabled : true;
            resolve({speed: currentSpeed, enabled: isEnabled});
        });
    });
}

// Function to set video playback speed
async function setVideoSpeed() {
    const settings = await getSettings();
    currentSpeed = settings.speed;
    isEnabled = settings.enabled;

    if (!isEnabled) {
        return; // Don't change speed if extension is disabled
    }

    const videos = document.getElementsByTagName('video');

    for (const video of videos) {
        // Only change speed if video is loaded and not already set to desired speed
        if (video.readyState > 0 && video.playbackRate !== currentSpeed) {
            video.playbackRate = currentSpeed;
        }
    }
}

// Function to run when page loads
async function initializeSpeedControl() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setVideoSpeed);
    } else {
        // Add a slight delay to ensure video is loaded
        setTimeout(setVideoSpeed, 1000);
    }
}

// Initialize the speed control
initializeSpeedControl();

// More efficient observer with debouncing
let timeoutId;
const observer = new MutationObserver(() => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(setVideoSpeed, 500); // Debounce calls
});

// Start observing the document with the configured parameters
observer.observe(document.body, {
    childList: true,
    subtree: true
});

// Also listen for YouTube player events
document.addEventListener('yt-player-updated', setVideoSpeed);

// Listen for changes to the settings from the options page
chrome.storage.onChanged.addListener(function(changes, namespace) {
    if (namespace === 'sync') {
        if (changes.speed) {
            currentSpeed = changes.speed.newValue;
        }
        if (changes.isEnabled !== undefined) {
            isEnabled = changes.isEnabled.newValue;
        }
        setVideoSpeed();
    }
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "updateSpeedSetting") {
        isEnabled = request.enabled;
        setVideoSpeed(); // Apply the new setting immediately
    }
});