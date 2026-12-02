import { useState } from 'react';
import { CheckCircle2, FileEdit, MessageSquare, Send, Trash2 } from 'lucide-react';
import { DiscussionReply, SessionData } from '../../types/lms';
import { countWords } from '../../utils/lmsHelpers';

interface DiscussionPanelProps {
  session: SessionData;
  studentName: string;
  onSaveDraft: (text: string, ref: string) => void;
  onSubmitReply: (text: string, ref: string) => void;
  onDeleteReply: (replyId: string) => void;
}

export default function DiscussionPanel({
  session,
  studentName,
  onSaveDraft,
  onSubmitReply,
  onDeleteReply,
}: DiscussionPanelProps) {
  const [text, setText] = useState(session.discussion.draftText);
  const [referenceText, setReferenceText] = useState(session.discussion.draftRef);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const words = countWords(text);
  const allPosts: DiscussionReply[] = [
    ...session.discussion.peerPosts,
    ...session.discussion.submittedReplies,
  ];

  const handleInsertStructure = () => {
    const template =
      'Izin menanggapi topik diskusi pada sesi ini.\n\n1. Konsep Utama:\n[Uraikan definisi atau teori berdasarkan BMP]\n\n2. Analisis & Contoh Penerapan:\n[Jelaskan relevansi konsep dengan studi kasus nyata]\n\n3. Simpulan:\n[Ringkas poin utama jawaban Anda]';
    setText((prev) => (prev.trim() ? `${prev.trim()}\n\n${template}` : template));
    setErrorMsg('');
  };

  const handleSaveDraft = () => {
    onSaveDraft(text, referenceText);
    setErrorMsg('');
    setFeedbackMsg('Draf tanggapan berhasil disimpan.');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (words < 10) {
      setErrorMsg('Tuliskan tanggapan minimal 10 kata agar argumentasi diskusi cukup jelas.');
      return;
    }
    setErrorMsg('');
    onSubmitReply(text.trim(), referenceText.trim());
    setText('');
    setReferenceText('');
    setFeedbackMsg('Tanggapan diskusi berhasil dikirim ke forum.');
    setTimeout(() => setFeedbackMsg(''), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Soal / Pemantik Diskusi */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Forum Diskusi Sesi {session.sessionNumber}
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              session.discussion.status === 'terkirim'
                ? 'text-emerald-700'
                : session.discussion.status === 'draf'
                  ? 'text-amber-700'
                  : 'text-slate-500'
            }`}
          >
            {session.discussion.status === 'terkirim' ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Sudah Menanggapi</span>
              </>
            ) : session.discussion.status === 'draf' ? (
              <>
                <FileEdit className="w-4 h-4 shrink-0" />
                <span>Draf Tersimpan</span>
              </>
            ) : (
              <>
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Belum Menanggapi</span>
              </>
            )}
          </span>
        </div>

        <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <p className="text-xs font-semibold text-[#0B4EA2]">
            Pertanyaan Pemantik Tutor
          </p>
          <p className="text-sm sm:text-[15px] text-slate-900 leading-relaxed font-medium">
            {session.discussion.prompt}
          </p>
          <p className="text-xs text-slate-600 pt-1">
            {session.discussion.rubricHint}
          </p>
        </div>
      </section>

      {/* Utas Diskusi */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-sm font-semibold text-slate-800">
            Utas Tanggapan ({allPosts.length})
          </h4>
        </div>

        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
          {allPosts.map((post) => {
            const isSelf = post.author === studentName;
            return (
              <article key={post.id} className="p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 text-sm">
                      {post.author}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={
                        post.role === 'Tutor'
                          ? 'font-semibold text-[#0B4EA2]'
                          : isSelf
                            ? 'font-semibold text-emerald-700'
                            : 'text-slate-500'
                      }
                    >
                      {isSelf ? 'Tanggapan Anda' : post.role}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {post.submittedAt}
                    </span>
                  </div>

                  {isSelf && (
                    <button
                      type="button"
                      onClick={() => onDeleteReply(post.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                {post.references && (
                  <p className="text-xs text-slate-500 pt-1">
                    <span className="font-medium text-slate-600">Sumber Rujukan:</span>{' '}
                    {post.references}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Formulir Tanggapan Baru */}
      <section className="pt-2 border-t border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-base font-semibold text-slate-900">
              Tulis Tanggapan Diskusi
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Anda dapat menyimpan draf terlebih dahulu sebelum mengirim ke forum.
            </p>
          </div>

          <button
            type="button"
            onClick={handleInsertStructure}
            className="px-3 py-1.5 text-xs font-medium text-[#0B4EA2] bg-[#0B4EA2]/8 hover:bg-[#0B4EA2]/14 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sisipkan Kerangka Jawaban
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`disc-text-${session.sessionNumber}`}
                className="text-sm font-medium text-slate-800"
              >
                Isi Tanggapan
              </label>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {words} kata
              </span>
            </div>
            <textarea
              id={`disc-text-${session.sessionNumber}`}
              rows={6}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Tuliskan analisis dan pendapat akademis Anda di sini..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`disc-ref-${session.sessionNumber}`}
              className="text-sm font-medium text-slate-800"
            >
              Daftar Pustaka / Sumber BMP
            </label>
            <input
              id={`disc-ref-${session.sessionNumber}`}
              type="text"
              value={referenceText}
              onChange={(e) => setReferenceText(e.target.value)}
              placeholder={`Contoh: BMP ${session.initiationMaterial.bmpModule}, Universitas Terbuka.`}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B4EA2] focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]/15"
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-sm text-red-600 font-medium">
              {errorMsg}
            </p>
          )}

          {feedbackMsg && (
            <p role="status" className="text-sm text-emerald-700 font-medium">
              {feedbackMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Simpan Draf
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0B4EA2] hover:bg-[#093E82] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Kirim Tanggapan</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
