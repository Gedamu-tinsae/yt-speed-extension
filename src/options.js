// Saves options to chrome.storage
function saveOptions() {
    const speed = document.getElementById('speed').value;
    console.log(`YouTube Speed Extension: Saving speed setting: ${speed}x`);

    chrome.storage.sync.set({
        speed: parseFloat(speed)
    }, function() {
        // Update status to let user know options were saved
        const status = document.getElementById('status');
        status.textContent = 'Options saved.';
        status.className = 'status success';
        console.log(`YouTube Speed Extension: Speed setting saved as ${speed}x`);
        setTimeout(function() {
            status.style.display = 'none';
        }, 2000);
    });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage
function restoreOptions() {
    console.log('YouTube Speed Extension: Restoring options from storage...');
    chrome.storage.sync.get({
        speed: 1.5
    }, function(items) {
        document.getElementById('speed').value = items.speed;
        console.log(`YouTube Speed Extension: Loaded speed setting: ${items.speed}x`);
    });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);