document.addEventListener(
    "DOMContentLoaded",
    () => {

        const contactNameElement =
            document.getElementById(
                "contactName"
            );

        const saveButton =
            document.getElementById(
                "saveContact"
            );

        const noteInput =
            document.getElementById(
                "noteInput"
            );

        const exportButton =
            document.getElementById(
                "exportCSV"
            );

        const contactList =
            document.getElementById(
                "savedContacts"
            );

        let currentContact = "";

        function loadContacts() {

            chrome.storage.local.get(
                ["contacts"],
                (result) => {

                    const contacts =
                        result.contacts || [];

                    contactList.innerHTML = "";

                    contacts.forEach(
                        (contact) => {

                            const li =
                                document.createElement(
                                    "li"
                                );

                            li.innerHTML =
                                "<strong>" +
                                contact.name +
                                "</strong><span class=\"note-text\">" +
                                (contact.note ||
                                    "No notes") +
                                "</span>";

                            contactList.appendChild(
                                li
                            );
                        }
                    );
                }
            );
        }

        chrome.tabs.query(
            {
                active: true,
                currentWindow: true
            },
            (tabs) => {

                chrome.tabs.sendMessage(
                    tabs[0].id,
                    {
                        action:
                            "getContact"
                    },
                    (response) => {

                        if (
                            response &&
                            response.contact
                        ) {

                            currentContact =
                                response.contact;

                            contactNameElement.textContent =
                                currentContact;

                        } else {

                            contactNameElement.textContent =
                                "No Contact Found";
                        }
                    }
                );
            }
        );

        saveButton.addEventListener(
            "click",
            () => {

                if (
                    !currentContact ||
                    currentContact ===
                        "No Contact Found"
                ) {

                    alert(
                        "Open a WhatsApp chat first"
                    );

                    return;
                }

                const note =
                    noteInput.value.trim();

                chrome.storage.local.get(
                    ["contacts"],
                    (result) => {

                        const contacts =
                            result.contacts || [];

                        const exists =
                            contacts.some(
                                c =>
                                    c.name ===
                                    currentContact
                            );

                        if (exists) {

                            alert(
                                "Contact already saved"
                            );

                            return;
                        }

                        contacts.push({
                            name:
                                currentContact,
                            note:
                                note
                        });

                        chrome.storage.local.set(
                            {
                                contacts:
                                    contacts
                            },
                            () => {

                                noteInput.value =
                                    "";

                                loadContacts();
                            }
                        );
                    }
                );
            }
        );

        exportButton.addEventListener(
            "click",
            () => {

                chrome.storage.local.get(
                    ["contacts"],
                    (result) => {

                        const contacts =
                            result.contacts || [];

                        let csv =
                            "Name,Note\n";

                        contacts.forEach(
                            contact => {

                                csv +=
                                    `"${contact.name}","${contact.note}"\n`;
                            }
                        );

                        const blob =
                            new Blob(
                                [csv],
                                {
                                    type:
                                        "text/csv"
                                }
                            );

                        const url =
                            URL.createObjectURL(
                                blob
                            );

                        const a =
                            document.createElement(
                                "a"
                            );

                        a.href = url;

                        a.download =
                            "contacts.csv";

                        a.click();

                        URL.revokeObjectURL(
                            url
                        );
                    }
                );
            }
        );

        loadContacts();
    }
);