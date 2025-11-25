// Saves options to chrome.storage
function saveOptions() {
    const speed = document.getElementById('speed').value;
    
    chrome.storage.sync.set({
        speed: parseFloat(speed)
    }, function() {
        // Update status to let user know options were saved
        const status = document.getElementById('status');
        status.textContent = 'Options saved.';
        status.className = 'status success';
        setTimeout(function() {
            status.style.display = 'none';
        }, 2000);
    });
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage
function restoreOptions() {
    chrome.storage.sync.get({
        speed: 1.5
    }, function(items) {
        document.getElementById('speed').value = items.speed;
    });
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.getElementById('save').addEventListener('click', saveOptions);