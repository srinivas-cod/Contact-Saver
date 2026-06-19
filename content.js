chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

    if (request.action === "getContact") {

        const contactElement = document.querySelector(
            '[data-testid="conversation-info-header-chat-title"]'
        );

        if (contactElement) {

            sendResponse({
                contact: contactElement.innerText.trim()
            });

        } else {

            sendResponse({
                contact: "No Contact Found"
            });

        }
    }

}); 