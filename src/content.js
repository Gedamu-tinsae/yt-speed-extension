// Default speed and enabled state - will be updated from storage if available
let currentSpeed = 1.5;
let isEnabled = true;

// Function to get settings from storage with error handling
async function getSettings() {
    return new Promise((resolve) => {
        try {
            chrome.storage.sync.get(['speed', 'isEnabled'], function(result) {
                // Check if the extension context is still valid
                if (chrome.runtime.lastError) {
                    console.log('YouTube Speed Extension: Extension context invalidated, using default settings');
                    resolve({speed: currentSpeed, enabled: isEnabled});
                    return;
                }

                currentSpeed = result.speed || 1.5;
                isEnabled = result.isEnabled !== undefined ? result.isEnabled : true;
                console.log(`YouTube Speed Extension: Settings loaded - Speed: ${currentSpeed}x, Enabled: ${isEnabled}`);
                resolve({speed: currentSpeed, enabled: isEnabled});
            });
        } catch (error) {
            console.log('YouTube Speed Extension: Error accessing storage, using default settings:', error.message);
            resolve({speed: currentSpeed, enabled: isEnabled});
        }
    });
}

// Function to set video playback speed
async function setVideoSpeed() {
    const settings = await getSettings();
    currentSpeed = settings.speed;
    isEnabled = settings.enabled;

    if (!isEnabled) {
        console.log('YouTube Speed Extension: Extension is disabled, skipping speed adjustment');
        return; // Don't change speed if extension is disabled
    }

    const videos = document.getElementsByTagName('video');
    let videosUpdated = 0;

    for (const video of videos) {
        // Only change speed if video is loaded and not already set to desired speed
        if (video.readyState > 0 && video.playbackRate !== currentSpeed) {
            video.playbackRate = currentSpeed;
            videosUpdated++;
            console.log(`YouTube Speed Extension: Set video speed to ${currentSpeed}x`);
        }
    }

    if (videosUpdated > 0) {
        console.log(`YouTube Speed Extension: Updated ${videosUpdated} video(s) to ${currentSpeed}x speed`);
    }
}

// Function to run when page loads
async function initializeSpeedControl() {
    console.log('YouTube Speed Extension: Initializing speed control...');
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setVideoSpeed);
        console.log('YouTube Speed Extension: Waiting for DOM content to load...');
    } else {
        // Add a slight delay to ensure video is loaded
        setTimeout(setVideoSpeed, 1000);
        console.log('YouTube Speed Extension: Running setVideoSpeed after 1 second delay...');
    }
}

// Initialize the speed control
initializeSpeedControl();

// More efficient observer with debouncing
let timeoutId;
const observer = new MutationObserver(() => {
    console.log('YouTube Speed Extension: DOM change detected, scheduling speed update...');
    clearTimeout(timeoutId);
    timeoutId = setTimeout(setVideoSpeed, 500); // Debounce calls
});

// Start observing the document with the configured parameters
observer.observe(document.body, {
    childList: true,
    subtree: true
});
console.log('YouTube Speed Extension: Started observing DOM changes');

// Also listen for YouTube player events
document.addEventListener('yt-player-updated', setVideoSpeed);
console.log('YouTube Speed Extension: Listening for YouTube player updates');

// Listen for changes to the settings from the options page with error handling
chrome.storage.onChanged.addListener(function(changes, namespace) {
    if (namespace === 'sync') {
        if (changes.speed) {
            currentSpeed = changes.speed.newValue;
            console.log(`YouTube Speed Extension: Speed changed to ${currentSpeed}x`);
        }
        if (changes.isEnabled !== undefined) {
            isEnabled = changes.isEnabled.newValue;
            console.log(`YouTube Speed Extension: Enabled state changed to ${isEnabled}`);
        }
        setVideoSpeed();
    }
});

// Error handling for runtime errors
chrome.runtime.onConnect.addListener(function(port) {
    if (chrome.runtime.lastError) {
        console.log('YouTube Speed Extension: Runtime connection error:', chrome.runtime.lastError.message);
    }
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === "updateSpeedSetting") {
        isEnabled = request.enabled;
        console.log(`YouTube Speed Extension: Received message from popup - Enabled: ${isEnabled}`);
        setVideoSpeed(); // Apply the new setting immediately
    }
});