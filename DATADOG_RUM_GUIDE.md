# Hướng dẫn track luồng user bằng Datadog RUM

Tài liệu này liệt kê **những đoạn code cần sửa** để một app React track được luồng thao tác của user (ví dụ luồng mua hàng: Shop → Product → Cart → Checkout → Confirmation) và hiển thị được **funnel** trên Datadog.

---

## 1. Cài dependencies

```bash
npm install @datadog/browser-rum @datadog/browser-rum-react react-router-dom@6
```

| Package | Vai trò |
|---|---|
| `@datadog/browser-rum` | SDK RUM lõi |
| `@datadog/browser-rum-react` | Tích hợp React (router + ErrorBoundary) |
| `react-router-dom@6` | Routing (mỗi bước = 1 route) |

---

## 2. Khởi tạo RUM — `src/datadog.ts`

```ts
import { datadogRum } from "@datadog/browser-rum";
import { reactPlugin } from "@datadog/browser-rum-react";

export function initDatadogRum() {
  datadogRum.init({
    applicationId: "<APPLICATION_ID>",
    clientToken: "<CLIENT_TOKEN>",
    site: "ap1.datadoghq.com",   // phải khớp region tài khoản
    service: "datadog-rum-test",
    env: "dev",
    version: "1.0.0",
    sessionSampleRate: 100,        // thu 100% session
    sessionReplaySampleRate: 20,
    trackResources: true,          // → track fetch/xhr (RUM Resources)
    trackUserInteractions: true,   // → tự sinh RUM Actions (click...)
    trackLongTasks: true,
    plugins: [reactPlugin({ router: true })], // → sinh RUM View theo route
  });
}
```

Ba dòng quyết định việc track luồng: `trackUserInteractions`, `trackResources`, và `plugins: [reactPlugin({ router: true })]`.

---

## 3. Init trước khi render — `src/main.tsx`

```tsx
import ReactDOM from "react-dom/client";
import App from "./App";
import { initDatadogRum } from "./datadog";

initDatadogRum(); // PHẢI gọi trước render, nếu không sẽ mất event đầu luồng

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
```

---

## 4. Router integration — `src/App.tsx`

Điểm dễ sai nhất: `createBrowserRouter` phải import từ **subpath của Datadog**, không phải từ `react-router-dom`.

```tsx
import { RouterProvider } from "react-router-dom";
// ✅ đúng: import từ Datadog để mỗi route trở thành 1 RUM View
import { createBrowserRouter } from "@datadog/browser-rum-react/react-router-v6";
// ❌ sai: import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "product/:id", element: <Product /> },
      { path: "cart", element: <Cart /> },
      { path: "checkout", element: <Checkout /> },
      { path: "confirmation", element: <Confirmation /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
```

> Với react-router v7 thì đổi subpath thành `@datadog/browser-rum-react/react-router` và import `RouterProvider` từ `react-router/dom`.

Kết quả: các View được tách theo route → `/`, `/product/:id`, `/cart`, `/checkout`, `/confirmation`.

---

## 5. Đánh dấu từng bước bằng custom action — `src/pages/*`

Ở mỗi bước quan trọng, thêm một dòng `addAction` để dựng funnel theo hành vi:

```ts
import { datadogRum } from "@datadog/browser-rum";

datadogRum.addAction("add_to_cart", { productId, price });
datadogRum.addAction("checkout_started", { total });
datadogRum.addAction("payment_submitted", { total });
datadogRum.addAction("purchase_completed", { orderId, total });
```

Danh sách action dùng trong project:

| Bước | Action |
|---|---|
| Xem danh mục | `catalog_viewed` |
| Bấm sản phẩm | `product_card_clicked` |
| Thêm giỏ hàng | `add_to_cart` |
| Bắt đầu checkout | `checkout_started` |
| Gửi thanh toán | `payment_submitted` |
| Mua thành công | `purchase_completed` |
| Checkout lỗi | `checkout_failed` |

---

## 6. Error tracking (tùy chọn) — `src/Layout.tsx` + `src/ErrorFallback.tsx`

```tsx
import { ErrorBoundary } from "@datadog/browser-rum-react";
import ErrorFallback from "./ErrorFallback";

<ErrorBoundary fallback={ErrorFallback}>
  <Outlet />
</ErrorBoundary>
```

Kèm `datadogRum.addError(err, { step: "payment_request" })` ở chỗ xử lý lỗi nghiệp vụ.

---

## 7. Kết thúc session (tùy chọn)

```ts
datadogRum.stopSession(); // dừng session hiện tại; session mới tự tạo khi có tương tác kế tiếp
```

Ngoài ra session tự hết hạn sau **15 phút không tương tác** hoặc tối đa **4 giờ**.

---

## Tóm tắt: mức tối thiểu để track luồng

Bắt buộc sửa **3 file**:

1. `datadog.ts` — `init()` + `reactPlugin({ router: true })`
2. `main.tsx` — gọi init **trước** render
3. `App.tsx` — `createBrowserRouter` import từ `@datadog/browser-rum-react/react-router-v6`

`pages/*` (custom action) và `Layout.tsx` (ErrorBoundary) là để dữ liệu giàu hơn, không bắt buộc.

---

## Xem funnel trên Datadog

1. Vào `https://ap1.datadoghq.com` → **Digital Experience / UX Monitoring → RUM Explorer**.
2. Chọn application `datadog-rum-test`.
3. Đổi **Visualize as → Funnel**.
4. Thêm các bước bằng View (`/`, `/product/:id`, `/cart`, `/checkout`, `/confirmation`) hoặc bằng Action (`add_to_cart` → `checkout_started` → `purchase_completed`).
5. (Tùy chọn) **Export → Add to Dashboard** để ghim lại.

> Funnel chỉ hiện dữ liệu sau khi đã có session thật. Chạy app, đi hết luồng vài lần rồi chờ vài phút.

---

## Giá trị cần lưu khi code

| Giá trị | Bí mật? | Ghi chú |
|---|---|---|
| `applicationId` | Không | Định danh RUM app |
| `clientToken` | Công khai được | Chỉ để gửi data, KHÁC với API key server |
| `site` | Không | Phải đúng region (`ap1.datadoghq.com`) |
| `service` / `env` / `version` | Không | Phân biệt dữ liệu giữa các môi trường |

Khuyến nghị: đưa các giá trị này vào `.env` (tiền tố `VITE_`), commit `.env.example`, và cho `.env` vào `.gitignore` để cấu hình khác nhau giữa dev/staging/prod.
