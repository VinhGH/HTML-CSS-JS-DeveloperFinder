// Lấy các phần tử cần thao tác trong giao diện
const buttonSearch = document.getElementById("button-search");
const searchInput = document.getElementById("search-input");
const emptyState = document.querySelector(".empty-state");
const resultSection = document.getElementById("result-section");


// ==========================================================
//  Khi load trang: kiểm tra xem trước đó có lưu kết quả nào không
//  Nếu có thì hiển thị lại để tiện xem, đỡ phải search lại
// ==========================================================
window.addEventListener("DOMContentLoaded", () => {
    const savedData = localStorage.getItem("stackUsers");
    const savedInput = localStorage.getItem("lastSearch");

    // Nếu lần trước có search → đưa giá trị cũ lại vào ô input
    if (savedInput) searchInput.value = savedInput;

    // Nếu có dữ liệu → ẩn empty-state và render lại
    if (savedData) {
        emptyState.style.display = "none";
        renderUI(JSON.parse(savedData));
    }
});


// ==========================================================
//  Hàm xử lý khi nhấn Search hoặc Enter
// ==========================================================
function handleSearch() {
    const inputValue = searchInput.value.trim();
    const errorBox = document.getElementById("error-box");

    // ========================
    // Trường hợp người dùng để trống input
    // Trả giao diện về lại trạng thái ban đầu
    // ========================
    if (!inputValue) {

        // Xóa dữ liệu đã lưu
        localStorage.removeItem("stackUsers");
        localStorage.removeItem("lastSearch");

        // Xoá danh sách kết quả
        resultSection.innerHTML = "";

        // Hiện empty-state
        emptyState.style.display = "block";

        // Ẩn thông báo lỗi nếu có
        errorBox.style.display = "none";

        return;   // Dừng, không gọi API khi input rỗng
    }

    // Nếu có nhập: ẩn empty-state và lỗi cũ
    emptyState.style.display = "none";
    errorBox.style.display = "none";

    // Tạo link API theo username nhập vào
    const url = `https://api.stackexchange.com/2.3/users?order=desc&sort=reputation&inname=${inputValue}&site=stackoverflow`;

    // Gọi API để lấy danh sách user
    fetch(url)
        .then(response => {
            // Nếu server trả lỗi HTTP (quota exceeded, limit…)
            if (!response.ok) throw new Error("API error");

            return response.json();
        })
        .then(data => {

            // Trường hợp API trả lỗi dạng JSON (ví dụ: quota exceeded)
            if (!data || data.error_id) {
                errorBox.style.display = "block";
                return;
            }

            // Lưu lịch sử search vào localStorage để reload không mất
            localStorage.setItem("stackUsers", JSON.stringify(data));
            localStorage.setItem("lastSearch", inputValue);

            // Render danh sách user
            renderUI(data);
        })
        .catch(err => {
            // Lỗi kết nối hoặc lỗi API
            console.log("Fetch error:", err);
            errorBox.style.display = "block";
        });
}


// ==========================================================
// Bắt sự kiện click vào nút Search
// ==========================================================
buttonSearch.addEventListener("click", handleSearch);


// ==========================================================
// Bắt sự kiện nhấn Enter trong ô input
// Ngăn reload trang và gọi search
// ==========================================================
searchInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        handleSearch();
    }
});


// ==========================================================
// Hàm dựng giao diện danh sách user
// data = object API trả về
// ==========================================================
function renderUI(data) {

    // Không có user khớp điều kiện
    if (!data.items || data.items.length === 0) {
        resultSection.innerHTML = "<p style='color:#fff;'>No users found.</p>";
        return;
    }

    // Tạo danh sách thẻ user theo cấu trúc giao diện
    const html = data.items.map(item => {
        const avatar = item.profile_image || "https://via.placeholder.com/64";
        const location = item.location || "Unknown";

        const gold = item.badge_counts?.gold || 0;
        const silver = item.badge_counts?.silver || 0;
        const bronze = item.badge_counts?.bronze || 0;

        return `
            <div class="card-container">

                <!-- Thông tin người dùng -->
                <div class="user-card">
                    <img src="${avatar}" alt="${item.display_name}" class="user-avatar">
                    <div class="user-info">
                        <h3 class="user-name">${item.display_name}</h3>
                        <p class="user-location">📍 ${location}</p>
                    </div>
                </div>

                <!-- Reputation -->
                <div class="user-stat">
                    <p class="label">Reputation</p>
                    <p class="value">${item.reputation.toLocaleString()}</p>
                </div>

                <!-- Badge -->
                <div class="user-badges">
                    <p class="label badges-label">Badges</p>

                    <div class="badge-list">
                        <div class="badge"><span class="dot gold"></span><span>${gold}</span></div>
                        <div class="badge"><span class="dot silver"></span><span>${silver}</span></div>
                        <div class="badge"><span class="dot bronze"></span><span>${bronze}</span></div>
                    </div>
                </div>

                <!-- Nút mở profile -->
                <button class="btn-view" onclick="window.open('${item.link}', '_blank')">
                    View Profile
                </button>
            </div>
        `;
    }).join('');

    // Đưa vào giao diện
    resultSection.innerHTML = html;
}
