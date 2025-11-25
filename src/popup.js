// Saves the enabled state to chrome.storage
function saveToggleState() {
    const isEnabled = document.getElementById('toggle').checked;
    console.log(`YouTube Speed Extension: Saving enabled state: ${isEnabled}`);

    chrome.storage.sync.set({
        isEnabled: isEnabled
    }, function() {
        console.log(`YouTube Speed Extension: Enabled state saved as ${isEnabled}`);
        // Send message to content script to update behavior
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            if (tabs.length > 0) {
                chrome.tabs.sendMessage(tabs[0].id, {
                    action: "updateSpeedSetting",
                    enabled: isEnabled
                }, function(response) {
                    if (chrome.runtime.lastError) {
                        console.log("YouTube Speed Extension: Could not send message to tab:", chrome.runtime.lastError.message);
                    } else {
                        console.log("YouTube Speed Extension: Message sent to tab successfully");
                    }
                });
            } else {
                console.log("YouTube Speed Extension: No active tab found to send message to");
            }
        });
    });
}

// Restores the toggle state using the preferences stored in chrome.storage
function restoreOptions() {
    console.log('YouTube Speed Extension: Restoring toggle state from storage...');
    chrome.storage.sync.get({
        isEnabled: true  // Default to enabled
    }, function(items) {
        document.getElementById('toggle').checked = items.isEnabled;
        updateStatusText(items.isEnabled);
        console.log(`YouTube Speed Extension: Loaded enabled state: ${items.isEnabled}`);
    });
}

// Updates the status text based on toggle state
function updateStatusText(isEnabled) {
    const statusText = document.getElementById('status');
    statusText.textContent = isEnabled ? "Speed adjustment: ON" : "Speed adjustment: OFF";
}

// Listen for changes to the toggle
document.getElementById('toggle').addEventListener('change', function() {
    console.log(`YouTube Speed Extension: Toggle changed to: ${this.checked}`);
    saveToggleState();
    updateStatusText(this.checked);
});

document.addEventListener('DOMContentLoaded', restoreOptions);