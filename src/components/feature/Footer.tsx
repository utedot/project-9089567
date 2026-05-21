import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#0d0b18] border-t border-[#c9a84c]/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-1">
            <img
              src="https://public.readdy.ai/ai/img_res/23de9f8e-3e37-4bb1-bd48-9e1f8df1487d.png"
              alt="Logo"
              className="h-10 w-auto object-contain mb-4"
            />
            <p className="text-[#e8e0d0]/50 text-sm leading-relaxed">
              最高品質のWebオリパ体験を提供するオンラインガチャサービス。レア封入率を誇る特別なパックをお楽しみください。
            </p>
            <div className="flex items-center gap-4 mt-4">
              <a href="#" className="w-8 h-8 flex items-center justify-center text-[#e8e0d0]/50 hover:text-[#c9a84c] transition-colors cursor-pointer">
                <i className="ri-twitter-x-line text-lg" />
              </a>
              <a href="#" className="w-8 h-8 flex items-center justify-center text-[#e8e0d0]/50 hover:text-[#c9a84c] transition-colors cursor-pointer">
                <i className="ri-instagram-line text-lg" />
              </a>
              <a href="#" className="w-8 h-8 flex items-center justify-center text-[#e8e0d0]/50 hover:text-[#c9a84c] transition-colors cursor-pointer">
                <i className="ri-youtube-line text-lg" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[#c9a84c] font-semibold text-sm tracking-wider mb-4">ナビゲーション</h4>
            <ul className="space-y-2">
              {[
                { label: "ホーム", path: "/" },
                { label: "ガチャ", path: "/gacha" },
                { label: "マイページ", path: "/mypage" },
              ].map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="text-[#e8e0d0]/50 hover:text-[#c9a84c] text-sm transition-colors cursor-pointer">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-[#c9a84c] font-semibold text-sm tracking-wider mb-4">サポート</h4>
            <ul className="space-y-2">
              {["利用規約", "プライバシーポリシー", "特定商取引法", "よくある質問", "お問い合わせ"].map((label) => (
                <li key={label}>
                  <a href="#" className="text-[#e8e0d0]/50 hover:text-[#c9a84c] text-sm transition-colors cursor-pointer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-[#c9a84c] font-semibold text-sm tracking-wider mb-4">インフォメーション</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-[#e8e0d0]/50 text-sm">
                <i className="ri-shield-check-line text-[#c9a84c] mt-0.5 flex-shrink-0" />
                <span>安全な決済システムを採用</span>
              </li>
              <li className="flex items-start gap-2 text-[#e8e0d0]/50 text-sm">
                <i className="ri-customer-service-2-line text-[#c9a84c] mt-0.5 flex-shrink-0" />
                <span>24時間サポート対応</span>
              </li>
              <li className="flex items-start gap-2 text-[#e8e0d0]/50 text-sm">
                <i className="ri-gift-line text-[#c9a84c] mt-0.5 flex-shrink-0" />
                <span>毎日ログインボーナス</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#c9a84c]/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[#e8e0d0]/30 text-xs">
            &copy; 2026 Oripa Premium. All rights reserved.
          </p>
          <p className="text-[#e8e0d0]/30 text-xs">
            ※ 本サービスはダミーデモサイトです。実際の決済・商品提供は行っておりません。
          </p>
        </div>
      </div>
    </footer>
  );
}
