// Saves the enabled state to chrome.storage
function saveToggleState() {
    const isEnabled = document.getElementById('toggle').checked;
    
    chrome.storage.sync.set({
        isEnabled: isEnabled
    }, function() {
        // Send message to content script to update behavior
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            chrome.tabs.sendMessage(tabs[0].id, {
                action: "updateSpeedSetting",
                enabled: isEnabled
            });
        });
    });
}

// Restores the toggle state using the preferences stored in chrome.storage
function restoreOptions() {
    chrome.storage.sync.get({
        isEnabled: true  // Default to enabled
    }, function(items) {
        document.getElementById('toggle').checked = items.isEnabled;
        updateStatusText(items.isEnabled);
    });
}

// Updates the status text based on toggle state
function updateStatusText(isEnabled) {
    const statusText = document.getElementById('status');
    statusText.textContent = isEnabled ? "Speed adjustment: ON" : "Speed adjustment: OFF";
}

// Listen for changes to the toggle
document.getElementById('toggle').addEventListener('change', function() {
    saveToggleState();
    updateStatusText(this.checked);
});

document.addEventListener('DOMContentLoaded', restoreOptions);