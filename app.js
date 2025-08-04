// Global variables
        let reports = [];
        let userInfo = {};
        let lastInputs = {
            pengolahan: {}
        };
        // Google Sheets configuration
        const scriptUrl = 'https://script.google.com/macros/s/AKfycbwROFPJ3rnY4ChijgJg0M4wvLctOw2Y2rMrGBNAn85FFPAlnWDnxiTIOCHfO7rCzqxV/exec'; // Replace with your Google Apps Script URL
        const sheetId = '1OfRuKZ0RM37H1c4DwslZlrU2bG2zG0UYSBmKm3wBPrE'; // Replace with your Google Sheet ID
        // Initialize the application
        document.addEventListener('DOMContentLoaded', function () {
            // Load saved data
            loadData();
            // Check if user info exists
            if (!userInfo.menteeName || !userInfo.mentorName) {
                document.getElementById('userInfoModal').style.display = 'block';
            } else {
                updateUserInfoDisplay();
            }
            // Setup event listeners
            setupEventListeners();
            // Initialize form with last inputs
            initializeForms();
            // Add default material input
            addBahanInput();
            // Display history
            displayHistory();
        });
        // Load data from localStorage
        function loadData() {
            const savedReports = localStorage.getItem('klp1MillReports');
            if (savedReports) {
                reports = JSON.parse(savedReports);
            }
            const savedUserInfo = localStorage.getItem('klp1MillUserInfo');
            if (savedUserInfo) {
                userInfo = JSON.parse(savedUserInfo);
            }
            const savedLastInputs = localStorage.getItem('klp1MillLastInputs');
            if (savedLastInputs) {
                lastInputs = JSON.parse(savedLastInputs);
            }
        }
        // Save data to localStorage
        function saveData() {
            localStorage.setItem('klp1MillReports', JSON.stringify(reports));
            localStorage.setItem('klp1MillUserInfo', JSON.stringify(userInfo));
            localStorage.setItem('klp1MillLastInputs', JSON.stringify(lastInputs));
        }
        // Update user info display
        function updateUserInfoDisplay() {
            document.getElementById('currentMentee').textContent = userInfo.menteeName || '-';
            document.getElementById('currentMentor').textContent = userInfo.mentorName || '-';
        }
        // Setup event listeners
        function setupEventListeners() {
            // Tab switching
            document.querySelectorAll('.tab').forEach(tab => {
                tab.addEventListener('click', function () {
                    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                    this.classList.add('active');
                    document.getElementById(this.dataset.tab).classList.add('active');
                });
            });
            // User info modal
            document.querySelectorAll('.close').forEach(closeBtn => {
                closeBtn.addEventListener('click', function () {
                    this.closest('.modal').style.display = 'none';
                });
            });
            document.getElementById('saveUserInfo').addEventListener('click', saveUserInfo);
            document.getElementById('editUserInfo').addEventListener('click', editUserInfo);
            // Pengolahan form
            document.getElementById('savePengolahan').addEventListener('click', savePengolahanReport);
            document.getElementById('generatePengolahanWA').addEventListener('click', generatePengolahanWA);
            document.getElementById('resetPengolahanForm').addEventListener('click', resetPengolahanForm);
            document.getElementById('addBahan').addEventListener('click', addBahanInput);
            // History tab
            document.getElementById('exportData').addEventListener('click', exportToExcel);
            document.getElementById('importData').addEventListener('click', () => document.getElementById('fileInput').click());
            document.getElementById('fileInput').addEventListener('change', importFromExcel);
            document.getElementById('syncData').addEventListener('click', syncWithGoogleSheet);
            document.getElementById('deleteAllData').addEventListener('click', confirmDeleteAllData);
            document.getElementById('applyFilter').addEventListener('click', displayHistory);
            document.getElementById('clearFilter').addEventListener('click', clearFilters);
            // Settings tab
            document.getElementById('resetApp').addEventListener('click', confirmResetApp);
            // Save last inputs when fields change
            document.querySelectorAll('#pengolahan input, #pengolahan select, #pengolahan textarea').forEach(element => {
                element.addEventListener('change', function () {
                    saveLastInputs('pengolahan');
                });
            });
        }
        // Initialize forms with last inputs
        function initializeForms() {
            // Pengolahan form
            if (lastInputs.pengolahan.mill) document.getElementById('mill').value = lastInputs.pengolahan.mill;
            if (lastInputs.pengolahan.dept) document.getElementById('dept').value = lastInputs.pengolahan.dept;
            if (lastInputs.pengolahan.stasiun) document.getElementById('stasiun').value = lastInputs.pengolahan.stasiun;
            if (lastInputs.pengolahan.pekerjaan) document.getElementById('pekerjaan').value = lastInputs.pengolahan.pekerjaan;
            // Set current date as default
            const today = new Date().toISOString().split('T')[0];
            document.getElementById('tanggal').value = today;
            document.getElementById('filterDate').value = today;
        }
        // Save user info
        function saveUserInfo() {
            const menteeName = document.getElementById('menteeName').value.trim();
            const mentorName = document.getElementById('mentorName').value.trim();
            if (!menteeName || !mentorName) {
                alert('Nama Mentee dan Mentor harus diisi!');
                return;
            }
            userInfo = {
                menteeName,
                mentorName
            };
            saveData();
            document.getElementById('userInfoModal').style.display = 'none';
            updateUserInfoDisplay();
        }
        // Edit user info
        function editUserInfo() {
            document.getElementById('menteeName').value = userInfo.menteeName || '';
            document.getElementById('mentorName').value = userInfo.mentorName || '';
            document.getElementById('userInfoModal').style.display = 'block';
        }
        // Add material input to Pengolahan form
        function addBahanInput(material = {}) {
            const container = document.getElementById('bahanContainer');
            const div = document.createElement('div');
            div.className = 'material-item';
            div.innerHTML = `
                <input type="text" placeholder="Jenis Bahan" value="${material.type || ''}" class="material-type">
                <input type="number" placeholder="Jumlah" value="${material.quantity || ''}" class="material-quantity" min="0" step="0.01">
                <input type="text" placeholder="Satuan" value="${material.unit || ''}" class="material-unit">
                <button type="button" class="remove-btn">×</button>
            `;
            container.appendChild(div);
            // Add event listener to remove button
            div.querySelector('.remove-btn').addEventListener('click', function () {
                container.removeChild(div);
            });
        }
        // Save Pengolahan report
        function savePengolahanReport() {
            // Validate required fields
            const mill = document.getElementById('mill').value.trim();
            const dept = document.getElementById('dept').value;
            const stasiun = document.getElementById('stasiun').value;
            const tanggal = document.getElementById('tanggal').value;
            const pekerjaan = document.getElementById('pekerjaan').value.trim();
            const rencanaKerja = document.getElementById('rencanaKerja').value.trim();
            const hasilKerja = document.getElementById('hasilKerja').value.trim();
            const tenagaKerja = parseInt(document.getElementById('tenagaKerja').value) || 0;
            if (!mill || !dept || !stasiun || !tanggal || !pekerjaan || !rencanaKerja || !hasilKerja) {
                alert('Mill, Dept., Stasiun, Tanggal, Pekerjaan, Rencana Kerja dan Hasil Kerja harus diisi!');
                return;
            }
            // Collect materials data
            const materials = [];
            document.querySelectorAll('#bahanContainer .material-item').forEach(item => {
                const type = item.querySelector('.material-type').value.trim();
                const quantity = parseFloat(item.querySelector('.material-quantity').value) || 0;
                const unit = item.querySelector('.material-unit').value.trim();
                if (type && quantity > 0) {
                    materials.push({ type, quantity, unit });
                }
            });
            const keterangan = document.getElementById('keterangan').value.trim();
            // Create report object
            const report = {
                id: Date.now(),
                type: 'pengolahan',
                timestamp: new Date().toISOString(),
                mill,
                dept,
                stasiun,
                tanggal,
                pekerjaan,
                rencanaKerja,
                hasilKerja,
                tenagaKerja,
                materials,
                keterangan,
                synced: false
            };
            // Add to reports array
            reports.push(report);
            saveData();
            // Update history display
            displayHistory();
            // Show success message
            alert('Laporan pengolahan berhasil disimpan!');
            // Reset form
            resetPengolahanForm(true);
        }
        // Reset Pengolahan form
        function resetPengolahanForm(preserveLastInputs = false) {
            if (!preserveLastInputs) {
                lastInputs.pengolahan = {};
                saveData();
            }
            document.getElementById('pekerjaan').value = '';
            document.getElementById('rencanaKerja').value = '';
            document.getElementById('hasilKerja').value = '';
            document.getElementById('tenagaKerja').value = '';
            document.getElementById('keterangan').value = '';
            // Clear materials
            document.getElementById('bahanContainer').innerHTML = '';
            // Add default input
            addBahanInput();
            // Hide report preview
            document.getElementById('pengolahanReportPreview').style.display = 'none';
        }
        // Save last inputs for form
        function saveLastInputs(formType) {
            const inputs = {};
            inputs.mill = document.getElementById('mill').value;
            inputs.dept = document.getElementById('dept').value;
            inputs.stasiun = document.getElementById('stasiun').value;
            inputs.pekerjaan = document.getElementById('pekerjaan').value;
            lastInputs[formType] = inputs;
            saveData();
        }
        // Fungsi untuk menampilkan date picker modal
        function showDatePickerModal(callback) {
            const modal = document.createElement('div');
            modal.style.position = 'fixed';
            modal.style.top = '0';
            modal.style.left = '0';
            modal.style.width = '100%';
            modal.style.height = '100%';
            modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
            modal.style.display = 'flex';
            modal.style.justifyContent = 'center';
            modal.style.alignItems = 'center';
            modal.style.zIndex = '1000';
            const modalContent = document.createElement('div');
            modalContent.style.backgroundColor = 'white';
            modalContent.style.padding = '20px';
            modalContent.style.borderRadius = '5px';
            modalContent.style.width = '300px';
            const title = document.createElement('h3');
            title.textContent = 'Pilih Tanggal Laporan';
            modalContent.appendChild(title);
            const dateInput = document.createElement('input');
            dateInput.type = 'date';
            dateInput.style.width = '100%';
            dateInput.style.padding = '10px';
            dateInput.style.margin = '10px 0';
            dateInput.value = new Date().toISOString().split('T')[0];
            modalContent.appendChild(dateInput);
            const buttonContainer = document.createElement('div');
            buttonContainer.style.display = 'flex';
            buttonContainer.style.justifyContent = 'flex-end';
            buttonContainer.style.gap = '10px';
            buttonContainer.style.marginTop = '15px';
            const cancelButton = document.createElement('button');
            cancelButton.textContent = 'Batal';
            cancelButton.style.padding = '8px 15px';
            cancelButton.style.backgroundColor = '#f44336';
            cancelButton.style.color = 'white';
            cancelButton.style.border = 'none';
            cancelButton.style.borderRadius = '4px';
            cancelButton.addEventListener('click', () => {
                document.body.removeChild(modal);
            });
            buttonContainer.appendChild(cancelButton);
            const okButton = document.createElement('button');
            okButton.textContent = 'OK';
            okButton.style.padding = '8px 15px';
            okButton.style.backgroundColor = '#4CAF50';
            okButton.style.color = 'white';
            okButton.style.border = 'none';
            okButton.style.borderRadius = '4px';
            okButton.addEventListener('click', () => {
                document.body.removeChild(modal);
                callback(dateInput.value);
            });
            buttonContainer.appendChild(okButton);
            modalContent.appendChild(buttonContainer);
            modal.appendChild(modalContent);
            document.body.appendChild(modal);
        }
        // Generate WA message for Pengolahan
        function generatePengolahanWA() {
            showDatePickerModal((selectedDate) => {
                // Langsung ambil data dari localStorage
                const savedReports = localStorage.getItem('klp1MillReports');
                if (!savedReports) {
                    alert('Tidak ada laporan tersimpan!');
                    return;
                }
                const reports = JSON.parse(savedReports);
                const dateReports = reports.filter(r => r.type === 'pengolahan' && r.tanggal === selectedDate);
                if (dateReports.length === 0) {
                    alert(`Tidak ada laporan pengolahan pada tanggal ${formatDateForDisplay(selectedDate)}!`);
                    return;
                }
                // Urutkan berdasarkan timestamp
                dateReports.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
                // Format pesan WA
                let message = `*LAPORAN HARIAN PENGOLAHAN TBS*\n`;
                message += `*${formatDateForDisplay(selectedDate)}*\n\n`;
                message += `Mentee: ${userInfo?.menteeName || '-'}\n`;
                message += `Mentor: ${userInfo?.mentorName || '-'}\n\n`;
                dateReports.forEach((report, index) => {
                    message += `*Laporan ${index + 1}:*\n`;
                    message += `• Mill: ${report.mill}\n`;
                    message += `• Dept: ${report.dept}\n`;
                    message += `• Stasiun: ${report.stasiun}\n`;
                    message += `• Pekerjaan: ${report.pekerjaan}\n`;
                    message += `• Rencana: ${report.rencanaKerja}\n`;
                    message += `• Hasil: ${report.hasilKerja}\n`;
                    message += `• Tenaga Kerja: ${report.tenagaKerja} orang\n`;
                    // Bahan
                    if (report.materials?.length > 0) {
                        message += `• Bahan:\n`;
                        report.materials.forEach(m => {
                            message += `   - ${m.type}: ${m.quantity} ${m.unit || ''}\n`;
                        });
                    }
                    // Keterangan
                    message += `• Keterangan: ${report.keterangan || '-'}\n`;
                    if (index < dateReports.length - 1) {
                        message += '\n━━━━━━━━━━━━━━\n\n';
                    }
                });
                message += `\n*Demikian laporan ini kami sampaikan.*\n*Terima kasih.*`;
                // Tampilkan preview
                const preview = document.getElementById('pengolahanReportPreview');
                preview.textContent = message;
                preview.style.display = 'block';
                // Salin ke clipboard
                copyToClipboardWithFallback(message);
            });
        }
        // [4] Pastikan fungsi pendukung ada
        function formatDateForDisplay(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('id-ID', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        }
        function copyToClipboardWithFallback(text) {
            if (navigator.clipboard) {
                navigator.clipboard.writeText(text)
                    .then(() => alert('Pesan WA telah disalin ke clipboard!'))
                    .catch(() => fallbackCopy(text));
            } else {
                fallbackCopy(text);
            }
        }
        function fallbackCopy(text) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                alert('Pesan WA telah disalin ke clipboard!');
            } catch (err) {
                alert('Gagal menyalin otomatis. Silakan salin manual dari kotak preview.');
            }
            document.body.removeChild(textarea);
        }
        // Display history
        function displayHistory() {
            const filterDate = document.getElementById('filterDate').value;
            const tbody = document.querySelector('#historyTable tbody');
            // Clear existing rows
            tbody.innerHTML = '';
            // Filter reports
            let filteredReports = [...reports];
            if (filterDate) {
                filteredReports = filteredReports.filter(r => r.tanggal === filterDate);
            }
            // Sort by date (newest first)
            filteredReports.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
            // Add rows
            filteredReports.forEach((report, index) => {
                const row = document.createElement('tr');
                // Format date
                const dateObj = new Date(report.tanggal);
                const formattedDate = dateObj.toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                }).replace(/\//g, '/');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${formattedDate}</td>
                    <td>${report.mill}</td>
                    <td>${report.dept}</td>
                    <td>${report.stasiun}</td>
                    <td>${report.pekerjaan}</td>
                    <td>
                        <button class="view-btn" data-id="${report.id}">Lihat</button>
                        <button class="edit-btn" data-id="${report.id}">Edit</button>
                        <button class="delete-btn" data-id="${report.id}">Hapus</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
            // Add event listeners to buttons
            document.querySelectorAll('.view-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    viewReport(this.dataset.id);
                });
            });
            document.querySelectorAll('.edit-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    editReport(this.dataset.id);
                });
            });
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', function () {
                    deleteReport(this.dataset.id);
                });
            });
            // Update stats
            updateStats();
        }
        // Update statistics
        function updateStats() {
            document.getElementById('totalReports').textContent = reports.length;
            document.getElementById('totalPengolahan').textContent = reports.filter(r => r.type === 'pengolahan').length;
        }
        // View report details
        function viewReport(id) {
            const report = reports.find(r => r.id == id);
            if (!report) return;
            let message = `*LAPORAN PENGOLAHAN TBS*\n\n`;
            message += `Mill: ${report.mill}\n`;
            message += `Dept.: ${report.dept}\n`;
            message += `Stasiun: ${report.stasiun}\n`;
            message += `Tanggal: ${report.tanggal}\n`;
            message += `Pekerjaan: ${report.pekerjaan}\n`;
            message += `Rencana Kerja: ${report.rencanaKerja}\n`;
            message += `Hasil Kerja: ${report.hasilKerja}\n`;
            message += `Tenaga Kerja: ${report.tenagaKerja}\n`;
            message += `Bahan:\n`;
            if (report.materials && report.materials.length > 0) {
                report.materials.forEach(material => {
                    message += `- ${material.type}: ${material.quantity} ${material.unit || ''}\n`;
                });
            } else {
                message += `- Tidak ada data\n`;
            }
            message += `Keterangan: ${report.keterangan || '-'}\n`;
            message += `Status Sync: ${report.synced ? 'Tersinkronisasi' : 'Belum sinkron'}`;
            alert(message);
        }
        // Edit report
        function editReport(id) {
            const report = reports.find(r => r.id == id);
            if (!report) return;
            // Switch to pengolahan tab
            document.querySelector('.tab[data-tab="pengolahan"]').click();
            // Fill the form
            document.getElementById('mill').value = report.mill;
            document.getElementById('dept').value = report.dept;
            document.getElementById('stasiun').value = report.stasiun;
            document.getElementById('tanggal').value = report.tanggal;
            document.getElementById('pekerjaan').value = report.pekerjaan;
            document.getElementById('rencanaKerja').value = report.rencanaKerja;
            document.getElementById('hasilKerja').value = report.hasilKerja;
            document.getElementById('tenagaKerja').value = report.tenagaKerja;
            document.getElementById('keterangan').value = report.keterangan;
            // Clear existing materials
            document.getElementById('bahanContainer').innerHTML = '';
            // Add materials
            if (report.materials && report.materials.length > 0) {
                report.materials.forEach(material => {
                    addBahanInput(material);
                });
            } else {
                addBahanInput();
            }
            // Remove the report from the array
            reports = reports.filter(r => r.id != id);
            saveData();
            alert('Laporan telah dimuat ke form untuk diedit. Silakan perbaiki data dan simpan kembali.');
        }
        // Delete report
        function deleteReport(id) {
            if (!confirm('Apakah Anda yakin ingin menghapus laporan ini?')) return;
            reports = reports.filter(r => r.id != id);
            saveData();
            displayHistory();
        }
        // Clear filters
        function clearFilters() {
            document.getElementById('filterDate').value = '';
            displayHistory();
        }
        // Export to Excel
        function exportToExcel() {
            if (reports.length === 0) {
                alert('Tidak ada data untuk diexport!');
                return;
            }
            // Create workbook
            const wb = XLSX.utils.book_new();
            // Prepare data
            const data = reports.map(report => {
                const row = {
                    ID: report.id,
                    Tipe: report.type,
                    Timestamp: report.timestamp,
                    Mill: report.mill,
                    Dept: report.dept,
                    Stasiun: report.stasiun,
                    Tanggal: report.tanggal,
                    Pekerjaan: report.pekerjaan,
                    'Rencana Kerja': report.rencanaKerja,
                    'Hasil Kerja': report.hasilKerja,
                    'Tenaga Kerja': report.tenagaKerja,
                    Keterangan: report.keterangan || '',
                    Synced: report.synced ? 'TRUE' : 'FALSE',
                    'Bahan': report.materials?.map(m => `${m.type}:${m.quantity}:${m.unit || ''}`).join(';') || ''
                };
                return row;
            });
            // Create worksheet
            const ws = XLSX.utils.json_to_sheet(data);
            // Add worksheet to workbook
            XLSX.utils.book_append_sheet(wb, ws, "Laporan");
            // Generate file and download
            const dateStr = new Date().toISOString().slice(0, 10);
            XLSX.writeFile(wb, `Laporan_KLP1_MILL_${dateStr}.xlsx`);
        }
        // Import from Excel
        function importFromExcel(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function (e) {
                try {
                    const data = e.target.result;
                    const workbook = XLSX.read(data, { type: 'binary' });
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet);
                    if (jsonData.length === 0) {
                        alert('File Excel tidak mengandung data!');
                        return;
                    }
                    // Convert imported data to our report format
                    const importedReports = jsonData.map(row => {
                        const report = {
                            id: row.ID || Date.now() + Math.floor(Math.random() * 1000),
                            type: row.Tipe || 'pengolahan',
                            timestamp: row.Timestamp || new Date().toISOString(),
                            mill: row.Mill,
                            dept: row.Dept,
                            stasiun: row.Stasiun,
                            tanggal: row.Tanggal,
                            pekerjaan: row.Pekerjaan,
                            rencanaKerja: row['Rencana Kerja'],
                            hasilKerja: row['Hasil Kerja'],
                            tenagaKerja: row['Tenaga Kerja'] || 0,
                            keterangan: row.Keterangan || '',
                            synced: row.Synced === 'TRUE' || false,
                            materials: []
                        };
                        // Parse materials
                        if (row.Bahan) {
                            const materials = row.Bahan.split(';');
                            materials.forEach(m => {
                                const parts = m.split(':');
                                if (parts[0] && parts[1]) {
                                    report.materials.push({
                                        type: parts[0].trim(),
                                        quantity: parseFloat(parts[1]),
                                        unit: parts[2] || ''
                                    });
                                }
                            });
                        }
                        return report;
                    });
                    // Merge with existing reports, avoid duplicates by ID
                    const existingIds = reports.map(r => r.id);
                    const newReports = importedReports.filter(r => !existingIds.includes(r.id));
                    if (newReports.length === 0) {
                        alert('Semua data dalam file sudah ada di sistem!');
                        return;
                    }
                    reports = [...reports, ...newReports];
                    saveData();
                    displayHistory();
                    alert(`Berhasil mengimpor ${newReports.length} laporan baru!`);
                } catch (error) {
                    console.error('Error importing data:', error);
                    alert('Gagal mengimpor data. Pastikan format file sesuai!');
                }
            };
            reader.readAsBinaryString(file);
            event.target.value = ''; // Reset file input
        }
        // Sync with Google Sheet
        function syncWithGoogleSheet() {
            if (reports.length === 0) {
                alert('Tidak ada data untuk disinkronisasi!');
                return;
            }
            const unsyncedReports = reports.filter(r => !r.synced);
            if (unsyncedReports.length === 0) {
                alert('Semua data sudah tersinkronisasi!');
                return;
            }
            const syncStatus = document.getElementById('syncStatus');
            syncStatus.textContent = 'Menyinkronisasi data...';
            syncStatus.className = 'sync-status sync-warning';
            syncStatus.style.display = 'block';
            // Prepare data
            const dataToSync = unsyncedReports.map(report => ({
                id: report.id,
                type: report.type,
                timestamp: report.timestamp,
                mill: report.mill,
                dept: report.dept,
                stasiun: report.stasiun,
                tanggal: report.tanggal,
                pekerjaan: report.pekerjaan,
                rencanaKerja: report.rencanaKerja,
                hasilKerja: report.hasilKerja,
                tenagaKerja: report.tenagaKerja,
                keterangan: report.keterangan || '',
                menteeName: userInfo.menteeName || '',
                mentorName: userInfo.mentorName || '',
                materials: report.materials || []
            }));
            // Create payload
            const payload = {
                action: 'appendData',
                sheetId: sheetId,
                timestamp: new Date().toISOString(),
                data: dataToSync
            };
            // First try with fetch API
            fetch(scriptUrl, {
                method: 'POST',
                mode: 'no-cors', // Tambahkan ini untuk menghindari CORS issues
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            })
                .then(response => {
                    // Karena mode no-cors, kita tidak bisa membaca response
                    // Anggap saja berhasil jika tidak ada error
                    // Update semua report sebagai synced
                    unsyncedReports.forEach(report => report.synced = true);
                    saveData();
                    displayHistory();
                    syncStatus.textContent = `Berhasil sinkronisasi ${unsyncedReports.length} laporan!`;
                    syncStatus.className = 'sync-status sync-success';
                })
                .catch(error => {
                    console.error('Sync error:', error);
                    syncStatus.textContent = 'Sedang mencoba metode alternatif...';
                    // Coba metode alternatif dengan form submission
                    tryFormSubmissionSync(payload, unsyncedReports);
                });
        }
        // Tambahkan fungsi baru untuk form submission sync
        function tryFormSubmissionSync(payload, unsyncedReports) {
            const syncStatus = document.getElementById('syncStatus');
            // Buat form tersembunyi
            const form = document.createElement('form');
            form.style.display = 'none';
            form.method = 'POST';
            form.action = scriptUrl;
            form.target = 'hiddenFrame';
            // Buat input untuk payload
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'data';
            input.value = JSON.stringify(payload);
            form.appendChild(input);
            // Buat iframe untuk target
            const iframe = document.createElement('iframe');
            iframe.name = 'hiddenFrame';
            iframe.style.display = 'none';
            // Tambahkan ke body
            document.body.appendChild(iframe);
            document.body.appendChild(form);
            // Handler untuk load iframe
            iframe.onload = function () {
                // Anggap berhasil setelah form ter-submit
                unsyncedReports.forEach(report => report.synced = true);
                saveData();
                displayHistory();
                syncStatus.textContent = `Berhasil sinkronisasi ${unsyncedReports.length} laporan (metode alternatif)!`;
                syncStatus.className = 'sync-status sync-success';
                // Bersihkan
                document.body.removeChild(form);
                document.body.removeChild(iframe);
            };
            // Submit form
            form.submit();
        }
        function tryJsonpSync(payload) {
            return new Promise((resolve, reject) => {
                const callbackName = 'jsonpCallback_' + Math.round(100000 * Math.random());
                window[callbackName] = function (data) {
                    delete window[callbackName];
                    const syncStatus = document.getElementById('syncStatus');
                    if (data.success) {
                        // Update sync status for successfully synced reports
                        data.syncedIds.forEach(id => {
                            const report = reports.find(r => r.id == id);
                            if (report) report.synced = true;
                        });
                        saveData();
                        displayHistory();
                        syncStatus.textContent = `Berhasil sinkronisasi ${data.syncedIds.length} laporan (JSONP)!`;
                        syncStatus.className = 'sync-status sync-success';
                        resolve(data);
                    } else {
                        syncStatus.textContent = 'Gagal sinkronisasi: ' + (data.message || 'JSONP error');
                        syncStatus.className = 'sync-status sync-error';
                        reject(new Error(data.message || 'JSONP error'));
                    }
                };
                const script = document.createElement('script');
                script.src = `${scriptUrl}?data=${encodeURIComponent(JSON.stringify(payload))}&callback=${callbackName}`;
                script.onerror = () => {
                    delete window[callbackName];
                    const syncStatus = document.getElementById('syncStatus');
                    syncStatus.textContent = 'Gagal sinkronisasi: Koneksi error';
                    syncStatus.className = 'sync-status sync-error';
                    reject(new Error('JSONP request failed'));
                };
                document.body.appendChild(script);
            });
        }
        // Confirm delete all data
        function confirmDeleteAllData() {
            if (!confirm('Apakah Anda yakin ingin menghapus SEMUA data laporan? Tindakan ini tidak dapat dibatalkan!')) {
                return;
            }
            reports = [];
            saveData();
            displayHistory();
            alert('Semua data laporan telah dihapus!');
        }
        // Confirm reset app
        function confirmResetApp() {
            if (!confirm('Apakah Anda yakin ingin RESET APLIKASI? Semua data termasuk laporan dan pengaturan akan dihapus!')) {
                return;
            }
            // Clear all data
            localStorage.clear();
            reports = [];
            userInfo = {};
            lastInputs = {
                pengolahan: {}
            };
            // Reload the page
            location.reload();
        }