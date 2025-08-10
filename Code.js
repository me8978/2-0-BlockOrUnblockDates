



//version 3.0 adding Jenny

// Guide emails mapping
const guideEmails = {
    'Samael': 'galansamael@gmail.com',
    'Juliana': 'juliana.nungo98@gmail.com',
    'Julien': 'guichardjulien98@gmail.com',
    'Andres': 'andresfelipeortiz273@gmail.com',
    'Jorge': 'felipe.garcia8906@gmail.com',
    'Jenny': 'jenny.rodriguez.pp@gmail.com'
};

// Guide calendar IDs mapping
const guideCalendarIds = {
    'Samael': '8ca1371ba96da33861b43da47b51366290f3b4cbc478afaa6a07e486db219258@group.calendar.google.com',
    'Juliana': 'a64584ecb93ed234d13093f577682c769adcaab07c82222fcee87d9b5c881841e@group.calendar.google.com',
    'Julien': '7728733444cbf785529bfda8f456073a4db855d2d039fd86ee6b9617b093e2fc@group.calendar.google.com',
    'Andres': '6b27b7c68491646562d01d368625d05016dd71e0e7540b82219e82ae7bc75847@group.calendar.google.com',
    'Jorge': 'a2318ad7276d6f6f18861c341e241e2a950cb268010e0f7aebb60851657d7e0f@group.calendar.google.com',
    'Jenny': '43f06e30a597d264f208c7929944062e087192a688b58498877524e4d6a1d82e@group.calendar.google.com'
};

// Spreadsheet ID where availability is stored
const SPREADSHEET_ID = '1szJBtzu8JpMxcGetIpi4f0Xs3NVYHH5rwF-EyD26JJc';

// Define Time Slots
const TIME_SLOTS = ['Morning', 'Afternoon', 'Night'];

// Define Timezone
const TIMEZONE = 'America/Bogota'; // Set to your actual timezone

// Define mappings for time slot emojis
const timeSlotEmoji = {
    'Morning': '🕰️',    // Clock
    'Afternoon': '☀️',  // Sun
    'Night': '🌙'        // Moon
};

// Admin Emails - Trimmed and lowercased
const ADMIN_EMAILS = ['galansamael@gmail.com', 'jorgeluischef27@gmail.com'].map(email => normalizeEmail(email));

// Contact Information
const CONTACT_PERSON = {
    name: 'Andres',
    email: 'marioop8907@gmail.com'
};

// === Helper Functions ===

/**
 * Normalizes an email by trimming whitespace and converting to lowercase.
 */
function normalizeEmail(email) {
    return email.toLowerCase().trim();
}

// Escapes special characters in a string for use in a regex pattern.
function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Parses a date string in various formats and returns a Date object.
function parseDate(dateString) {
    // Try parsing YYYY-MM-DD format
    let parts = dateString.split('-');
    if (parts.length === 3) {
        const [year, month, day] = parts.map(num => parseInt(num, 10));
        if (isValidDateComponents(year, month, day)) {
            return new Date(year, month - 1, day);
        }
    }

    // Try parsing DD/MM/YYYY format
    parts = dateString.split('/');
    if (parts.length === 3) {
        const [day, month, year] = parts.map(num => parseInt(num, 10));
        if (isValidDateComponents(year, month, day)) {
            return new Date(year, month - 1, day);
        }
    }

    // Fallback to built-in Date parsing
    const parsedDate = new Date(dateString);
    return isValidDate(parsedDate) ? parsedDate : null;
}

// Validates that year, month, and day components are numbers.
function isValidDateComponents(year, month, day) {
    return !isNaN(year) && !isNaN(month) && !isNaN(day);
}

// Checks if a Date object is valid.
function isValidDate(date) {
    return date instanceof Date && !isNaN(date);
}

// Maps time slot string from form input to standardized time slot.
function mapTimeSlot(formTimeSlot) {
    const timeSlotMap = {
        'morning': 'Morning',
        'afternoon': 'Afternoon',
        'night': 'Night',
        'all day': 'Full Day' // Changed to 'Full Day' for consistency
    };
    return timeSlotMap[formTimeSlot.toLowerCase().trim()] || formTimeSlot;
}

/**
 * Retrieves all events for a specific time slot for a guide on a given date.
 * Returns an array of matching events.
 */
function getEventsForTimeSlot(calendar, date, guideName, timeSlot) {
    const events = calendar.getEventsForDay(date);

    // Log all event titles for debugging
    console.log(`\nAll events found on ${Utilities.formatDate(date, TIMEZONE, 'yyyy-MM-dd')} for guide "${guideName}":`);
    events.forEach(event => {
        console.log(`- "${event.getTitle().trim()}"`);
    });

    // Define the regex pattern with flexible spacing and case-insensitive matching
    // The pattern allows any characters after the time slot to account for emojis
    const pattern = `^${escapeRegex(guideName)}\\s*-\\s*(Available|Unavailable)\\s*-\\s*${escapeRegex(timeSlot)}(?:\\s+.*)?$`;
    const regex = new RegExp(pattern, 'i'); // 'i' for case-insensitive

    // Filter and return all matching events
    const matchingEvents = events.filter(event => regex.test(event.getTitle().trim()));
    console.log(`Matching events for "${timeSlot}": ${matchingEvents.length}`);
    matchingEvents.forEach(event => {
        console.log(`--> "${event.getTitle().trim()}"`);
    });

    return matchingEvents;
}

/**
 * Deletes all events for a specific time slot for a guide on a given date.
 */
function deleteEventsForTimeSlot(calendar, date, guideName, timeSlot) {
    const events = getEventsForTimeSlot(calendar, date, guideName, timeSlot);
    if (events.length === 0) {
        console.log(`No existing events found for "${guideName}" on ${Utilities.formatDate(date, TIMEZONE, 'yyyy-MM-dd')} for "${timeSlot}".`);
        return;
    }

    events.forEach(event => {
        console.log(`Deleting event: "${event.getTitle().trim()}"`);
        event.deleteEvent();
    });
}

/**
 * Deletes all events for a guide on a specific date.
 * (Used when "Full Day" is selected)
 */
function deleteAllEventsForGuideOnDate(calendar, date, guideName) {
    const events = calendar.getEventsForDay(date);
    const formattedDate = Utilities.formatDate(date, TIMEZONE, 'yyyy-MM-dd');
    console.log(`\nDeleting all events for "${guideName}" on ${formattedDate}`);

    events.forEach(event => {
        const title = event.getTitle().trim();
        if (title.startsWith(`${guideName} - `)) {
            console.log(`- Deleting event: "${title}"`);
            event.deleteEvent();
        }
    });
}

/**
 * Finds the row number for a given date in the sheet.
 */
function getRowForDate(sheet, date) {
    const dateString = Utilities.formatDate(date, TIMEZONE, "yyyy-MM-dd");
    const dateColumn = sheet.getRange("A:A").getValues();

    console.log(`\nLooking for date "${dateString}" in sheet "${sheet.getName()}"`);

    for (let i = 0; i < dateColumn.length; i++) {
        let cellDate = dateColumn[i][0];
        if (cellDate instanceof Date) {
            cellDate = Utilities.formatDate(cellDate, TIMEZONE, "yyyy-MM-dd");
        } else {
            cellDate = cellDate.toString().trim();
        }
        console.log(`Row ${i + 1}: "${cellDate}"`);
        if (cellDate === dateString) {
            console.log(`--> Found date on row ${i + 1}`);
            return i + 1; // Row numbers start from 1
        }
    }
    console.warn(`--> Date "${dateString}" not found in sheet "${sheet.getName()}"`);
    return -1;
}

/**
 * Sends an email to the guide informing them that the date cannot be blocked.
 */
function notifyGuideCannotBlock(guideName, guideEmail, date, timeSlot) {
    // Ensure date is a Date object
    let dateObj = date;
    if (typeof date !== 'object' || !(date instanceof Date)) {
        dateObj = parseDate(date);
        if (!dateObj) {
            console.error(`Invalid date format: "${date}"`);
            return;
        }
    }

    const subject = 'Unable to Block Availability';
    const body = `
Hi ${guideName},

We noticed you attempted to block your availability on ${Utilities.formatDate(dateObj, TIMEZONE, 'MMMM dd, yyyy')} during the "${timeSlot}" time slot.

However, this date/time is marked as "Busy" due to an already assigned tour. Please contact Samael, Andres, or Jorge for further assistance.

Thank you,
Your Management Team
    `.trim();
    MailApp.sendEmail(guideEmail, subject, body);
    console.log(`Sent "Cannot Block" email to "${guideEmail}"`);
}

/**
 * Sends an email to admins notifying them that a guide is trying to block a busy date.
 */
function notifyAdminsGuideAttempt(guideName, date, timeSlot) {
    // Ensure date is a Date object
    let dateObj = date;
    if (typeof date !== 'object' || !(date instanceof Date)) {
        dateObj = parseDate(date);
        if (!dateObj) {
            console.error(`Invalid date format: "${date}"`);
            return;
        }
    }

    const subject = `Guide "${guideName}" Attempted to Block a Busy Date`;
    const body = `
Attention,

The guide "${guideName}" has attempted to block their availability on ${Utilities.formatDate(dateObj, TIMEZONE, 'MMMM dd, yyyy')} during the "${timeSlot}" time slot.

However, this date/time is already marked as "Busy" due to an assigned tour.

Please review this attempt and take necessary actions.

Regards,
Availability Management System
    `.trim();
    ADMIN_EMAILS.forEach(adminEmail => {
        MailApp.sendEmail(adminEmail, subject, body);
        console.log(`Sent admin notification to "${adminEmail}"`);
    });
}

/**
 * Sends an email to notify of a name/email mismatch during form submission.
 */
function notifyUnauthorizedSubmission(submitterEmail, guideName) {
    const subject = 'Unauthorized Availability Modification Attempt';
    const body = `
Hi,

We detected an attempt to modify availability using the name "${guideName}" with your email address "${submitterEmail}".

If this was not you, please ignore this email. If you believe this is an error, contact the support team.

Thank you,
Your Management Team
    `.trim();

    // Send email to the submitter
    MailApp.sendEmail(submitterEmail, subject, body);
    console.log(`Sent unauthorized submission notification to "${submitterEmail}"`);

    // Notify admins about the unauthorized attempt
    const adminSubject = `Unauthorized Submission Detected from "${submitterEmail}"`;
    const adminBody = `
An unauthorized attempt was made to modify availability using the name "${guideName}" with the email "${submitterEmail}".

Please review this attempt and take necessary actions.

Regards,
Availability Management System
    `.trim();

    ADMIN_EMAILS.forEach(adminEmail => {
        MailApp.sendEmail(adminEmail, adminSubject, adminBody);
        console.log(`Sent unauthorized attempt notification to admin "${adminEmail}"`);
    });
}

/**
 * Updates availability for a specific row and time slot in the spreadsheet.
 * Returns true if the update was successful, false otherwise.
 */
function updateAvailabilityForRow(sheet, row, action, timeSlot, guideName) {
    const newValue = action === 'Block' ? 'Unavailable' : 'Available';
    const guideEmail = guideEmails[guideName];

    // Retrieve the date from the first column
    let dateValue = sheet.getRange(row, 1).getValue();

    // Parse date if it's a string
    if (typeof dateValue === 'string') {
        dateValue = parseDate(dateValue);
        if (!dateValue) {
            console.error(`Invalid date format in row ${row}: "${sheet.getRange(row, 1).getValue()}"`);
            return false;
        }
    }

    if (timeSlot === 'Full Day') {
        // Define the columns for all time slots
        const timeSlotColumns = {
            'Morning': 2,
            'Afternoon': 3,
            'Night': 4
        };

        // Retrieve current values for all time slots
        const currentValues = sheet.getRange(row, 2, 1, 3).getValues()[0];
        const updates = [newValue, newValue, newValue];
        let shouldUpdate = true;

        // Iterate through each time slot to check for "Busy" status
        TIME_SLOTS.forEach((slot, index) => {
            if (currentValues[index] === 'Busy') {
                shouldUpdate = false;
                console.warn(`Cannot update "${slot}" on ${Utilities.formatDate(dateValue, TIMEZONE, 'yyyy-MM-dd')} as it is marked "Busy".`);
                // Send notification emails
                notifyGuideCannotBlock(guideName, guideEmails[guideName], dateValue, slot);
                notifyAdminsGuideAttempt(guideName, dateValue, slot);
            }
        });

        if (shouldUpdate) {
            // Update all time slots to the new value
            sheet.getRange(row, 2, 1, 3).setValues([updates]);
            console.log(`Updated all time slots to "${newValue}" for row ${row}`);
            return true; // Indicate success
        } else {
            console.log(`Skipped updating all time slots for row ${row} due to "Busy" status`);
            return false; // Indicate failure
        }
    } else {
        // Update specific time slot
        const timeSlotColumnMap = {
            'Morning': 2,
            'Afternoon': 3,
            'Night': 4
        };
        const column = timeSlotColumnMap[timeSlot];
        if (column) {
            const currentValue = sheet.getRange(row, column).getValue();
            if (currentValue === 'Busy') {
                // Send notification emails
                notifyGuideCannotBlock(guideName, guideEmails[guideName], dateValue, timeSlot);
                notifyAdminsGuideAttempt(guideName, dateValue, timeSlot);
                console.warn(`Cannot update "${timeSlot}" on ${Utilities.formatDate(dateValue, TIMEZONE, 'yyyy-MM-dd')} as it is marked "Busy".`);
                console.log(`Skipped updating "${timeSlot}" for row ${row} due to "Busy" status`);
                return false; // Indicate failure
            } else {
                // Update the cell as usual
                sheet.getRange(row, column).setValue(newValue);
                console.log(`Updated "${timeSlot}" to "${newValue}" for row ${row}`);
                return true; // Indicate success
            }
        } else {
            console.error(`Invalid time slot: "${timeSlot}"`);
            return false; // Indicate failure
        }
    }
}

/**
 * Creates or updates an all-day event for a specific time slot with the new emojis.
 */
function createOrUpdateEvent(calendar, date, guideName, action, timeSlot) {
    // Determine the status based on the action
    const status = action === 'Block' ? 'Unavailable' : 'Available';
    
    // Assign the appropriate emoji based on the time slot
    const emoji = timeSlotEmoji[timeSlot] || '❓'; // Fallback emoji

    // Define the event title with emoji, ensuring no trailing spaces
    const eventTitle = `${guideName} - ${status} - ${timeSlot} ${emoji}`.trim();

    // Define the event color based on availability
    const eventColor = status === 'Unavailable' ? CalendarApp.EventColor.RED : CalendarApp.EventColor.BLUE;

    // Create the all-day event
    calendar.createAllDayEvent(eventTitle, date, {
        description: `Guide: ${guideName}`,
        color: eventColor
    });

    console.log(`Created event: "${eventTitle}" on ${Utilities.formatDate(date, TIMEZONE, 'yyyy-MM-dd')}`);
}

/**
 * Sends a confirmation email to the guide after updating availability.
 * (Optional Enhancement)
 */
// Removed individual confirmation emails to send a summary instead
// function sendConfirmationEmail(...) { ... }

/**
 * Main function to process form submissions.
 */
function processFormSubmission(e) {
    try {
        const response = e.response;
        const itemResponses = response.getItemResponses();
        const submittedEmail = response.getRespondentEmail();

        // Initialize variables to hold form data
        let guideName, action, dateOption, specificDate, startDate, endDate, timeSlot, selectedDay;

        // Process each item response
        itemResponses.forEach(itemResponse => {
            const question = itemResponse.getItem().getTitle().trim();
            const answer = itemResponse.getResponse();

            // Map answers to variables based on the question
            if (question.includes("Your Name")) {
                guideName = answer.trim();
            } else if (question.includes("What do you want to do")) {
                action = answer.trim();
            } else if (question === "Choose one") {
                dateOption = answer.trim();
            } else if (question.includes("date you wish to change the availability on")) {
                specificDate = parseDate(answer.trim());
            } else if (question.includes("start date")) {
                startDate = parseDate(answer.trim());
            } else if (question.includes("end date")) {
                endDate = parseDate(answer.trim());
            } else if (question.includes("whole day or a time during")) {
                timeSlot = mapTimeSlot(answer.trim());
            } else if (question.includes("select the day of the week")) {
                selectedDay = answer.trim();
            }
        });

        // Log the received form data
        console.log(`\nReceived form submission from "${submittedEmail}" for guide "${guideName}"`);
        console.log(`Action: "${action}", Date Option: "${dateOption}", Time Slot: "${timeSlot}"`);

        // Validate guide email
        const expectedEmail = guideEmails[guideName];
        const submittedEmailNormalized = normalizeEmail(submittedEmail);

        // Check if the submitted email is either the guide's email or an admin email
        const isAdmin = ADMIN_EMAILS.includes(submittedEmailNormalized);

        if (!expectedEmail || (submittedEmailNormalized !== normalizeEmail(expectedEmail) && !isAdmin)) {
            // Email mismatch; do not proceed
            console.warn(`Email mismatch for guide: "${guideName}". Submission email: "${submittedEmail}"`);
            
            // Send notification email about the mismatch to the submitter and admins
            notifyUnauthorizedSubmission(submittedEmail, guideName);
            return;
        }

        // Access the guide's sheet
        const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
        const sheet = spreadsheet.getSheetByName(guideName);
        if (!sheet) {
            // Guide's sheet not found; do not proceed
            console.warn(`Sheet not found for guide: "${guideName}"`);
            return;
        }

        // Get the guide's calendar
        const calendarId = guideCalendarIds[guideName];
        if (!calendarId) {
            // Guide's calendar ID not found; do not proceed
            console.warn(`Calendar ID not found for guide: "${guideName}"`);
            return;
        }
        const calendar = CalendarApp.getCalendarById(calendarId);
        if (!calendar) {
            // Unable to access the calendar; do not proceed
            console.warn(`Unable to access calendar for guide: "${guideName}"`);
            return;
        }

        // Determine dates to update based on dateOption
        let datesToUpdate = [];
        switch (dateOption) {
            case 'Specific Date':
                if (specificDate) {
                    datesToUpdate = [specificDate];
                }
                break;
            case 'Timeframe':
                if (startDate && endDate) {
                    datesToUpdate = generateDateRange(startDate, endDate);
                }
                break;
            case 'Day of the Week':
                if (startDate && endDate && selectedDay) {
                    datesToUpdate = getSelectedDaysInRange(startDate, endDate, selectedDay);
                }
                break;
            default:
                // Unrecognized date option
                console.warn(`Unrecognized date option: "${dateOption}"`);
                return;
        }

        console.log(`Dates to update: ${datesToUpdate.map(d => Utilities.formatDate(d, TIMEZONE, 'yyyy-MM-dd')).join(', ')}`);

        if (datesToUpdate.length > 0) {
            const guideEmail = guideEmails[guideName];
            updateAvailabilityForDates(sheet, calendar, datesToUpdate, action, timeSlot, guideName, guideEmail);
        }
    } catch (error) {
        handleError(error, e);
    }
}

/**
 * Updates availability for the specified dates on the sheet and calendar.
 * Collects information about successes and failures to send a summary email.
 */
function updateAvailabilityForDates(sheet, calendar, dates, action, timeSlot, guideName, guideEmail) {
    const successfulDates = [];
    const failedDates = [];

    dates.forEach(date => {
        const row = getRowForDate(sheet, date);
        if (row !== -1) {
            let updateSuccess = false;

            if (timeSlot === 'Full Day') {
                // Update all time slots in the spreadsheet
                updateSuccess = updateAvailabilityForRow(sheet, row, action, 'Full Day', guideName);

                if (updateSuccess) {
                    // Delete all existing events for the guide on this date
                    deleteAllEventsForGuideOnDate(calendar, date, guideName);

                    // Create events for all time slots with the specified action
                    TIME_SLOTS.forEach(slot => {
                        createOrUpdateEvent(calendar, date, guideName, action, slot);
                    });

                    // Add to successful dates
                    successfulDates.push({
                        date: date,
                        timeSlot: 'Full Day',
                        status: action === 'Block' ? 'Unavailable' : 'Available'
                    });
                } else {
                    // Add to failed dates
                    failedDates.push({
                        date: date,
                        timeSlot: 'Full Day',
                        reason: 'One or more time slots are marked as "Busy".'
                    });
                }
            } else {
                // Update specific time slot in the spreadsheet
                updateSuccess = updateAvailabilityForRow(sheet, row, action, timeSlot, guideName);

                if (updateSuccess) {
                    // Delete all existing events for this time slot
                    deleteEventsForTimeSlot(calendar, date, guideName, timeSlot);

                    // Create or update the specific time slot event
                    createOrUpdateEvent(calendar, date, guideName, action, timeSlot);

                    // Add to successful dates
                    successfulDates.push({
                        date: date,
                        timeSlot: timeSlot,
                        status: action === 'Block' ? 'Unavailable' : 'Available'
                    });
                } else {
                    // Add to failed dates
                    failedDates.push({
                        date: date,
                        timeSlot: timeSlot,
                        reason: `The "${timeSlot}" time slot is marked as "Busy".`
                    });
                }
            }
        } else {
            // Date not found in sheet
            failedDates.push({
                date: date,
                timeSlot: timeSlot,
                reason: 'Date not found in the spreadsheet.'
            });
        }
    });

    // After processing all dates, send a summary email
    sendSummaryEmail(guideName, guideEmail, successfulDates, failedDates);
}

/**
 * Sends a summary email to the guide after processing multiple dates.
 * @param {string} guideName - The name of the guide.
 * @param {string} guideEmail - The email of the guide.
 * @param {Array} successfulDates - Array of objects containing Date, Time Slot, and Status.
 * @param {Array} failedDates - Array of objects containing Date, Time Slot, and Reason for failure.
 */
function sendSummaryEmail(guideName, guideEmail, successfulDates, failedDates) {
    // Format the dates for readability
    const formattedSuccessDates = successfulDates.map(entry => {
        const formattedDate = Utilities.formatDate(entry.date, TIMEZONE, 'MMMM dd, yyyy');
        return `${formattedDate} (${entry.timeSlot}) - ${entry.status}`;
    }).join('<br>');

    const formattedFailedDates = failedDates.map(entry => {
        const formattedDate = Utilities.formatDate(entry.date, TIMEZONE, 'MMMM dd, yyyy');
        return `${formattedDate} (${entry.timeSlot}) - ${entry.reason}`;
    }).join('<br>');

    const totalProcessed = successfulDates.length + failedDates.length;
    const timestamp = Utilities.formatDate(new Date(), TIMEZONE, 'MMMM dd, yyyy HH:mm:ss');

    const subject = 'Availability Update Summary';

    let body = `<p>Hi ${guideName},</p>
    
<p>We have processed your availability update request on <strong>${timestamp}</strong>. Here is the summary:</p>
<p><strong>Total Dates Processed:</strong> ${totalProcessed}</p>`;

    if (successfulDates.length > 0) {
        body += `<h3>Successfully Updated Dates:</h3>
<p>${formattedSuccessDates}</p>`;
    }

    if (failedDates.length > 0) {
        body += `<h3>Failed to Update Dates:</h3>
<p>${formattedFailedDates}</p>
<p>These dates could not be updated because they are marked as "Busy" or already have the desired status. Please contact the support team at <strong>Eatable Stories</strong> for further assistance.</p>`;
    }

    body += `<p>Thank you,<br>Your Management Team</p>`;

    MailApp.sendEmail({
        to: guideEmail,
        subject: subject,
        htmlBody: body
    });

    console.log(`Sent summary email to "${guideEmail}"`);
}

/**
 * Simplified error handling: Logs errors to the console and sends a brief email notification.
 */
function handleError(error, formEvent) {
    console.error('Error processing form submission:', error);

    // Send email notification to admins
    const subject = 'Error in Guide Availability Form Submission';
    const body = `
An error occurred while processing a form submission:

Error: ${error.toString()}

Please check the script logs for more details.
    `.trim();
    ADMIN_EMAILS.forEach(email => {
        MailApp.sendEmail(email, subject, body);
        console.log(`Sent error notification to admin "${email}"`);
    });
}

/**
 * Generates a range of dates between startDate and endDate, inclusive.
 */
function generateDateRange(startDate, endDate) {
    const dates = [];
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
        dates.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
}

/**
 * Retrieves all dates matching the selected day of the week within the date range.
 */
function getSelectedDaysInRange(startDate, endDate, selectedDay) {
    const daysMap = {
        'Sunday': 0,
        'Monday': 1,
        'Tuesday': 2,
        'Wednesday': 3,
        'Thursday': 4,
        'Friday': 5,
        'Saturday': 6
    };
    const selectedDayNum = daysMap[selectedDay];
    const dates = [];
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
        if (currentDate.getDay() === selectedDayNum) {
            dates.push(new Date(currentDate));
        }
        currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
}

/**
 * Entry point function triggered on form submission.
 */
function onFormSubmit(e) {
    try {
        processFormSubmission(e);
    } catch (error) {
        handleError(error, e);
    }
}

