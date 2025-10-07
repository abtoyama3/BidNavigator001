'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, FileText, Calendar, Scale, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      {/* ナビゲーションバー */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>TOPに戻る</span>
              </Link>
              <div className="w-px h-6 bg-gray-300"></div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                  <Scale className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    利用規約
                  </h1>
                  <p className="text-sm text-gray-500">サービス利用に関する規約</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* メインコンテンツ */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm border border-gray-200 p-8"
          >
            {/* 更新情報 */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-blue-900">最終更新日</span>
              </div>
              <p className="text-blue-800">2024年9月23日</p>
            </div>

            {/* 利用規約内容 */}
            <div className="prose prose-lg max-w-none">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                <FileText className="w-6 h-6 mr-3 text-blue-600" />
                第1条（適用）
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                本利用規約（以下「本規約」）は、BidNavigater（以下「当サービス」）が提供する
                入札情報検索サービス（以下「本サービス」）の利用条件を定めるものです。
                利用者は、本規約に同意の上、本サービスを利用するものとします。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第2条（定義）</h2>
              <div className="space-y-4 text-gray-700">
                <p>本規約において使用する用語の意義は、次の各号に定めるところによります：</p>
                <ol className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">1</span>
                    <span>「利用者」とは、本サービスを利用する個人または法人をいいます。</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">2</span>
                    <span>「アカウント」とは、利用者が本サービスを利用するために登録する情報をいいます。</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-0.5">3</span>
                    <span>「コンテンツ」とは、本サービスを通じて提供される入札情報等の情報をいいます。</span>
                  </li>
                </ol>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第3条（利用登録）</h2>
              <div className="space-y-4 text-gray-700">
                <p>本サービスの利用を希望する者は、本規約に同意の上、当サービスが定める方法によって利用登録を申請し、当サービスがこれを承認することによって、利用登録が完了するものとします。</p>
                <p>当サービスは、利用登録の申請者に以下の事由があると判断した場合、利用登録の申請を承認しないことがあり、その理由については一切の開示義務を負わないものとします：</p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>利用登録の申請に際して虚偽の事項を届け出た場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>本規約に違反したことがある者からの申請である場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>その他、当サービスが利用登録を相当でないと判断した場合</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第4条（料金および支払方法）</h2>
              <div className="space-y-4 text-gray-700">
                <p>利用者は、本サービスの有料部分の対価として、当サービスが別途定め、本ウェブサイトに表示する料金を、当サービスが指定する方法により支払うものとします。</p>
                <p>利用者が料金の支払を遅滞した場合には、利用者は年14.6％の割合による遅延損害金を支払うものとします。</p>
                <p>料金の詳細については、個別の契約書面にて定めるものとします。</p>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第5条（禁止事項）</h2>
              <div className="space-y-4 text-gray-700">
                <p>利用者は、本サービスの利用にあたり、以下の行為をしてはなりません：</p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>法令または公序良俗に違反する行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>犯罪行為に関連する行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>本サービスの内容等、本サービスに含まれる著作権、商標権ほか知的財産権を侵害する行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>当サービス、ほかの利用者、またはその他第三者のサーバーまたはネットワークの機能を破壊したり、妨害したりする行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>本サービスによって得られた情報を商業的に利用する行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>当サービスの運営を妨害するおそれのある行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>不正アクセスをし、またはこれを試みる行為</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>その他、当サービスが不適切と判断する行為</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第6条（本サービスの提供の停止等）</h2>
              <div className="space-y-4 text-gray-700">
                <p>当サービスは、以下のいずれかの事由があると判断した場合、利用者に事前に通知することなく本サービスの全部または一部の提供を停止または中断することができるものとします：</p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>本サービスにかかるコンピュータシステムの保守点検または更新を行う場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>地震、落雷、火災、停電または天災などの不可抗力により、本サービスの提供が困難となった場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>コンピュータまたは通信回線等が事故により停止した場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>その他、当サービスが本サービスの提供が困難と判断した場合</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第7条（利用制限および登録抹消）</h2>
              <div className="space-y-4 text-gray-700">
                <p>当サービスは、利用者が以下のいずれかに該当する場合には、事前の通知なく、利用者に対して、本サービスの全部もしくは一部の利用を制限し、または利用者としての登録を抹消することができるものとします：</p>
                <ul className="space-y-2 ml-6">
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>本規約のいずれかの条項に違反した場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>登録事項に虚偽の事実があることが判明した場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>料金等の支払債務の不履行があった場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>当サービスからの連絡に対し、一定期間返答がない場合</span>
                  </li>
                  <li className="flex items-start">
                    <span className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    <span>その他、当サービスが本サービスの利用を適当でないと判断した場合</span>
                  </li>
                </ul>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第8条（退会）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                利用者は、当サービスの定める退会手続により、本サービスから退会できるものとします。
                退会手続きは、当サービスが定める方法により行うものとします。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第9条（保証の否認および免責事項）</h2>
              <div className="space-y-4 text-gray-700">
                <p>当サービスは、本サービスに事実上または法律上の瑕疵（安全性、信頼性、正確性、完全性、有効性、特定の目的への適合性、セキュリティなどに関する欠陥、エラーやバグ、権利侵害などを含みます。）がないことを明示的にも黙示的にも保証しておりません。</p>
                <p>当サービスは、本サービスに起因して利用者に生じたあらゆる損害について、当サービスの故意又は重過失による場合を除き、一切の責任を負いません。</p>
                <p>当サービスは、本サービスに関して、利用者と他の利用者または第三者との間において生じた取引、連絡または紛争等について一切責任を負いません。</p>
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第10条（サービス内容の変更等）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                当サービスは、利用者に通知することなく、本サービスの内容を変更しまたは本サービスの提供を中止することができるものとし、これによって利用者に生じた損害について一切の責任を負いません。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第11条（利用規約の変更）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                当サービスは、必要と判断した場合には、利用者に通知することなくいつでも本規約を変更することができるものとします。
                なお、本規約の変更後、本サービスの利用を開始した場合には、当該利用者は変更後の規約に同意したものとみなします。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第12条（個人情報の取扱い）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                当サービスは、本サービスの利用によって取得する個人情報については、当サービスのプライバシーポリシーに従い適切に取り扱うものとします。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第13条（通知または連絡）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                利用者と当サービスとの間の通知または連絡は、当サービスの定める方法によって行うものとします。
                当サービスは、利用者から、当サービスが別途定める方式に従った変更届け出がない限り、現在登録されている連絡先が有効なものとみなして当該連絡先へ通知または連絡を行い、これらは、利用者に到達したものとみなします。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第14条（権利義務の譲渡の禁止）</h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                利用者は、当サービスの書面による事前の承諾なく、利用契約上の地位または本規約に基づく権利もしくは義務を第三者に譲渡し、または担保に供することはできません。
              </p>

              <h2 className="text-2xl font-bold text-gray-900 mb-6">第15条（準拠法・裁判管轄）</h2>
              <div className="space-y-4 text-gray-700">
                <p>本規約の解釈にあたっては、日本法を準拠法とします。</p>
                <p>本サービスに関して紛争が生じた場合には、当サービスの本店所在地を管轄する裁判所を専属的合意管轄とします。</p>
              </div>

              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-blue-800 text-sm">
                  <strong>お問い合わせ:</strong> 本利用規約に関するお問い合わせは、
                  <a href="mailto:legal@biddnavigater.com" className="text-blue-600 hover:underline">legal@biddnavigater.com</a>
                  までご連絡ください。
                </p>
              </div>

              {/* 戻るボタン */}
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => {
                    // 画面を閉じる
                    window.close();
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>閉じる</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
