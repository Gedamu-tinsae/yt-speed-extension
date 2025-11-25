chrome.runtime.onInstalled.addListener(() => {
    console.log('YouTube Speed Extension installed');
    // Set default values for settings
    chrome.storage.sync.set({
        speed: 1.5,
        isEnabled: true
    });
});