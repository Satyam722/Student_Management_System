// Data holders
let students = []; // Holds the original data (Part 1)
let currentStudents = []; // Holds the currently displayed/filtered data

// --- Part 1: Data Import ---
async function fetchStudents() {
    try {
        // IMPORTANT: Ensure your data.json file is in the same directory as script.js
        const response = await fetch('./data.json'); 
        students = await response.json();
        currentStudents = [...students];
        console.log(`Successfully loaded ${students.length} students.`);
        // Default display on load (Part 3)
        displayTable(currentStudents, 'student-table-container'); 
    } catch (error) {
        console.error('Error fetching student data. Ensure data.json exists and is valid.', error);
        document.getElementById('student-table-container').innerHTML = '<p class="error">Error loading data. Check console for details.</p>';
    }
}

// --- Part 3: Table Display Logic ---
function displayTable(data, containerId, isGenderTable = false) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = ''; // Clear previous content

    if (data.length === 0) {
        container.innerHTML = '<p>No students found matching the criteria.</p>';
        return;
    }

    // Set a title for gender tables
    if (isGenderTable) {
        const gender = data[0]?.gender || '';
        container.insertAdjacentHTML('beforebegin', `<h2>${gender} Students (${data.length} Total)</h2>`);
    }

    let html = `
        <table id="${containerId}-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Gender</th>
                    <th>Class</th>
                    <th>Marks</th>
                    <th>Passing</th>
                    <th>Email</th>
                </tr>
            </thead>
            <tbody>
    `;

    data.forEach(student => {
        const fullName = `${student.first_name} ${student.last_name}`;
        // Part 3: Show "passing" or "failed" instead of boolean
        const passingStatusText = student.passing ? 'passing' : 'failed';
        const passingClass = student.passing ? 'passing' : 'failed';

        html += `
            <tr>
                <td data-label="ID">${student.id}</td>
                <td data-label="Name" class="name-cell">
                    <img src="${student.img_src}" alt="${fullName}" class="student-img">
                    ${fullName}
                </td>
                <td data-label="Gender">${student.gender}</td>
                <td data-label="Class">${student.class}</td>
                <td data-label="Marks">${student.marks}</td>
                <td data-label="Passing"><span class="${passingClass}">${passingStatusText}</span></td>
                <td data-label="Email">${student.email}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    container.innerHTML = html;
}

// --- Part 4: Search Functionality ---
const searchInput = document.getElementById('search-input');

function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase().trim();
    
    // Clear gender tables container
    document.getElementById('gender-tables').innerHTML = '';
    
    // Reset to full data if search is cleared
    if (searchTerm === '') {
        currentStudents = [...students];
    } else {
        // Filter logic (case insensitive, Part 4)
        currentStudents = students.filter(student => {
            const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
            const email = student.email.toLowerCase();
            
            return fullName.includes(searchTerm) || 
                   email.includes(searchTerm);
        });
    }
    
    // Update the main table dynamically
    displayTable(currentStudents, 'student-table-container');
}

// Attach event listener for dynamic search (triggered on input change, Part 4)
searchInput.addEventListener('input', handleSearch);


// --- Part 5: Sorting Functionality ---
function handleSort(criteria) {
    let sortedData = [...students]; // Always start with the original full data set
    
    // Clear search input and gender container for sorting actions
    searchInput.value = '';
    document.getElementById('gender-tables').innerHTML = '';
    
    let containerToUse = 'student-table-container';
    let contentContainer = document.getElementById('student-table-container');

    // Make sure the main table container is visible/active
    contentContainer.style.display = 'block';

    switch (criteria) {
        case 'A-Z': // Sort A->Z: Ascending order of full name
            sortedData.sort((a, b) => {
                const nameA = `${a.first_name} ${a.last_name}`;
                const nameB = `${b.first_name} ${b.last_name}`;
                return nameA.localeCompare(nameB);
            });
            break;

        case 'Z-A': // Sort Z->A: Descending order of full name
            sortedData.sort((a, b) => {
                const nameA = `${a.first_name} ${a.last_name}`;
                const nameB = `${b.first_name} ${b.last_name}`;
                return nameB.localeCompare(nameA);
            });
            break;

        case 'marks': // Sort by marks: Ascending order
            sortedData.sort((a, b) => a.marks - b.marks);
            break;

        case 'passing': // Sort by passing: Show only passing students
            sortedData = sortedData.filter(student => student.passing);
            break;

        case 'class': // Sort by class: Ascending order of class
            // Assuming class is a number for numerical sorting
            sortedData.sort((a, b) => a.class - b.class); 
            break;

        case 'gender': // Sort by gender: Display two tables (Part 5)
            // Hide the main table container
            contentContainer.innerHTML = '';
            
            const femaleStudents = students.filter(s => s.gender.toLowerCase() === 'female');
            const maleStudents = students.filter(s => s.gender.toLowerCase() === 'male');

            const genderContainer = document.getElementById('gender-tables');
            // Create nested divs for separate table insertion
            genderContainer.innerHTML = '<div id="female-table"></div><div id="male-table"></div>';

            // Display two separate tables
            displayTable(femaleStudents, 'female-table', true);
            displayTable(maleStudents, 'male-table', true);
            currentStudents = [...students]; // Keep currentStudents full for consistency
            return; // Exit function, as display is already handled

        case 'default':
            sortedData = [...students]; // Reset to original unsorted data
            break;
    }
    
    // Update the currentStudents reference and display the single table
    currentStudents = sortedData; 
    displayTable(currentStudents, containerToUse);
}


// Start the application
fetchStudents();
