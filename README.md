# PokéConnect

Trò nối cặp Pokémon kiểu Onet. Chọn hai ô giống nhau có thể nối bằng tối đa ba đoạn thẳng. Trò chơi có ba kích thước bàn, 10 màn với quy tắc dịch chuyển khác nhau, gợi ý, đảo bài, combo, Pokédex và bảng điểm lưu trên thiết bị.

## Chạy bản web

1. Cài Node.js 22.12 trở lên.
2. Chạy `npm ci` trong thư mục dự án.
3. Chạy `npm run dev` và mở địa chỉ Vite hiển thị.
4. Kiểm tra bằng `npm run lint`, `npm test` và `npm run build`.

## Tạo bản Android

1. Cài Android Studio, JDK 21, Android SDK Platform 36 và Build Tools 36.0.0. Đặt `JAVA_HOME` trỏ tới JDK và `ANDROID_HOME` trỏ tới thư mục SDK nếu dùng dòng lệnh.
2. Chạy `npm ci` rồi `npm run android:sync` để đóng gói bản web vào dự án Android.
3. Mở thư mục `android` bằng Android Studio, đợi đồng bộ Gradle, chọn thiết bị và bấm Run. Để xuất bản phát hành, chọn **Build > Generate Signed Bundle / APK**, tạo hoặc chọn khóa ký và chọn APK hoặc Android App Bundle.

Trên Windows, từ thư mục dự án chạy `cd android` rồi `.\gradlew.bat assembleDebug` để tạo APK thử nghiệm. APK nằm tại `android/app/build/outputs/apk/debug/app-debug.apk`. Chạy `.\gradlew.bat bundleRelease` để tạo AAB, cấu hình khóa ký phát hành trước khi phân phối. Trên macOS/Linux dùng `./gradlew` thay cho `.\gradlew.bat`.

Workflow `.github/workflows/android-build.yml` tạo APK debug và lưu trong mục Artifacts khi push hoặc chạy thủ công.

## Trên thiết bị

Chạm hai ô để nối. Dùng nút Gợi ý và Đảo bài khi cần. Nút tạm dừng hoặc nút Back Android sẽ tạm dừng ván đang chơi. Khi chuyển sang ứng dụng khác, đồng hồ dừng và người chơi có thể tiếp tục. Điểm, ván đang chơi, độ khó, âm thanh và Pokédex được lưu cục bộ. Hình ảnh và âm thanh được đóng gói sẵn để chơi ngoại tuyến. Màn nhỏ có thể cuộn ngang bàn chơi.

## Điều hướng giữa trò chơi

Thanh đầu gồm Bàn đấu, Pokédex, Hướng dẫn và Kỷ lục. Trên Android, chạm tên PokéConnect ở góc đầu thanh để mở SuperMario Reborn nếu đã cài. Ván đang chơi được tạm dừng khi mở trò chơi kia. Mỗi ứng dụng lưu kỷ lục riêng trên thiết bị.

Hướng dẫn tóm tắt ba kiểu nối và cách dùng trợ giúp. Để xem quy luật từng màn, chọn **Xem màn chơi và quy luật** hoặc mở **Bàn đấu > Tùy chọn > Chọn màn và xem quy luật**. Chạm số màn để xem trước, sau đó chọn Bắt đầu chơi để bắt đầu ván mới. Kỷ lục hiển thị điểm cao nhất và các lượt đã lưu, có bước xác nhận khi xóa lịch sử.

## Giao diện dùng chung

`src/ui/GameChrome.tsx` và `src/ui/gameChrome.css` dùng cùng quy cách với SuperMario Reborn cho thanh đầu, cửa sổ và kỷ lục. Hai file được giữ trong từng dự án để build độc lập. Trên máy tính bảng, ứng dụng ưu tiên hướng ngang. Điện thoại nhỏ vẫn có thể xoay.

Thanh trạng thái đặt đồng hồ đếm ngược, âm thanh và tạm dừng cạnh thông tin bàn. Chạm Bàn đấu khi đang ở bàn để mở bộ chọn màn. Chơi lại bắt đầu lại màn hiện tại và đặt điểm lượt về 0.

Cửa sổ Tạm dừng có nút Tiếp tục và Ván mới. Ván mới cho phép chọn quy mô bàn và màn chơi trước khi bắt đầu. Đóng bảng chọn sẽ giữ ván đang chơi.

Khi hết giờ, cửa sổ Kết thúc ván hiển thị điểm, màn và combo cao nhất. Chơi lại bắt đầu lại màn hiện tại. Ván mới mở bộ chọn quy mô và màn.

## Nguồn hình ảnh

Hình artwork được lấy từ [PokeAPI sprites](https://github.com/PokeAPI/sprites), theo nguồn mà bản web gốc sử dụng. Pokémon và hình nhân vật thuộc chủ sở hữu tương ứng. Hãy kiểm tra quyền sử dụng trước khi phân phối công khai. Hình vector dự phòng có trong `src/data/pokemonData.tsx`.
