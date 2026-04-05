import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { productApi } from '../api/product';
import { categoryApi } from '../api/category';
import { uploadApi } from '../api/upload';
import { useAuth } from '../context/AuthContext';
import type { Category } from '../types';

interface PreviewFile {
  file: File;
  preview: string;
}

type Step = 'form' | 'submit';

export default function CreateProduct() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryError, setCategoryError] = useState('');
  const [form, setForm] = useState({
    productName: '',
    description: '',
    condition: 'NEW',
    weightKg: '',
    categoryId: '',
  });
  const [previews, setPreviews] = useState<PreviewFile[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  // Step 2 — submission form
  const [step, setStep] = useState<Step>('form');
  const [createdProductId, setCreatedProductId] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [submissionNote, setSubmissionNote] = useState('');

  useEffect(() => {
    categoryApi.getAll()
      .then((r) => {
        setCategories(r.data);
        if (r.data.length === 0) setCategoryError('no_categories');
      })
      .catch(() => setCategoryError('fetch_failed'));
  }, []);

  // Not a seller — show blocked screen
  if (user && user.role !== 'SELLER' && user.role !== 'ADMIN') {
    return (
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">ลงสินค้าประมูล</h1>
        <div className="card text-center py-10 space-y-3">
          <div className="text-4xl">🔒</div>
          <p className="text-white font-semibold">ต้องมีสิทธิ์ SELLER</p>
          <p className="text-zinc-400 text-sm">
            บัญชีของคุณมี role เป็น <span className="text-yellow-400 font-mono">{user.role}</span>
            <br />กรุณาติดต่อแอดมินเพื่อขอเปิดสิทธิ์ SELLER ก่อนลงสินค้า
          </p>
        </div>
      </div>
    );
  }

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm({ ...form, [k]: e.target.value });

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newPreviews = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removePreview = (index: number) => {
    setPreviews((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await productApi.create({
        productName: form.productName,
        description: form.description || undefined,
        condition: form.condition || undefined,
        weightKg: parseFloat(form.weightKg),
        categoryId: form.categoryId,
      });

      const productId = res.data.id;

      if (previews.length > 0) {
        for (let i = 0; i < previews.length; i++) {
          setUploadProgress(`Uploading image ${i + 1}/${previews.length}...`);
          await uploadApi.uploadProductImage(productId, previews[i].file);
        }
      }

      setCreatedProductId(productId);
      setStep('submit');
    } catch (e: any) {
      setError(e.response?.data?.message ?? e.message);
    } finally {
      setLoading(false);
      setUploadProgress('');
    }
  };

  const handleSubmitForReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await productApi.submitForReview(createdProductId, {
        trackingNumber: trackingNumber.trim(),
        submissionNote: submissionNote.trim() || undefined,
      });
      navigate('/dashboard');
    } catch (e: any) {
      setError(e.response?.data?.message ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 'submit') {
    return (
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-2">ส่งสินค้าให้เรา</h1>
        <p className="text-zinc-400 text-sm mb-6">
          สินค้าถูกสร้างแล้ว กรุณาจัดส่งสินค้าจริงมาที่เราและกรอกข้อมูลพัสดุด้านล่าง
          แอดมินจะตรวจสอบและอนุมัติก่อนเปิดประมูล
        </p>
        <div className="card">
          <form onSubmit={handleSubmitForReview} className="space-y-4">
            <div>
              <label className="label">เลขพัสดุ (Tracking Number) *</label>
              <input
                className="input"
                placeholder="เช่น TH1234567890, KE12345678"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                required
              />
              <p className="text-zinc-500 text-xs mt-1">เลข tracking ของพัสดุที่ส่งสินค้ามาให้เรา</p>
            </div>

            <div>
              <label className="label">หมายเหตุถึงแอดมิน (ไม่บังคับ)</label>
              <textarea
                className="input h-20 resize-none"
                placeholder="เช่น ส่ง Kerry แล้ว มีกล่องพร้อมอุปกรณ์ครบ"
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
              />
            </div>

            <div className="bg-zinc-800 rounded-lg p-3 text-sm text-zinc-400">
              <p className="font-medium text-white mb-1">ขั้นตอนต่อไป</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>จัดส่งสินค้าจริงมาตามที่อยู่ที่ได้รับ</li>
                <li>กรอกเลข tracking แล้วกด "ส่งคำขอ"</li>
                <li>แอดมินตรวจสอบและรับสินค้า</li>
                <li>เมื่ออนุมัติแล้วจึงจะสร้าง auction ได้</li>
              </ol>
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary">
                ข้ามตอนนี้
              </button>
              <button type="submit" className="btn-primary flex-1" disabled={loading}>
                {loading ? 'กำลังส่ง...' : 'ส่งคำขอ'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Create Product</h1>
      <div className="card">
        <form onSubmit={handleCreateProduct} className="space-y-4">
          <div>
            <label className="label">Product Name *</label>
            <input className="input" value={form.productName} onChange={set('productName')} required />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input h-24 resize-none" value={form.description} onChange={set('description')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Condition</label>
              <select className="input" value={form.condition} onChange={set('condition')}>
                {['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Weight (kg) *</label>
              <input
                className="input"
                type="number"
                min={0.01}
                step={0.01}
                value={form.weightKg}
                onChange={set('weightKg')}
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Category *</label>
            {categoryError === 'fetch_failed' && (
              <div className="bg-red-950 border border-red-800 text-red-400 text-sm px-3 py-2 rounded-lg mb-2">
                ดึง category ไม่ได้ — ตรวจสอบว่า backend รันอยู่และ login แล้ว
              </div>
            )}
            {categoryError === 'no_categories' && (
              <div className="bg-yellow-950 border border-yellow-800 text-yellow-400 text-sm px-3 py-2 rounded-lg mb-2">
                ยังไม่มี category — Admin ต้องสร้างก่อน{' '}
                <a href="/admin" className="underline font-semibold">ไปหน้า Admin</a>
              </div>
            )}
            <select className="input" value={form.categoryId} onChange={set('categoryId')} required disabled={categories.length === 0}>
              <option value="">{categories.length === 0 ? 'ไม่มี category' : 'Select category'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Image Upload */}
          <div>
            <label className="label">Product Images</label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-600 transition-colors"
            >
              <div className="text-3xl mb-2">📷</div>
              <p className="text-gray-400 text-sm">Click to select images</p>
              <p className="text-gray-600 text-xs mt-1">JPEG, PNG, WEBP, GIF</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFiles}
            />

            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {previews.map((p, i) => (
                  <div key={i} className="relative group">
                    <img
                      src={p.preview}
                      alt=""
                      className="w-full h-24 object-cover rounded-lg border border-gray-700"
                    />
                    <button
                      type="button"
                      onClick={() => removePreview(i)}
                      className="absolute top-1 right-1 bg-red-700 hover:bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {uploadProgress && (
            <p className="text-indigo-400 text-sm animate-pulse">{uploadProgress}</p>
          )}
          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={loading}>
              {loading ? (uploadProgress || 'Creating...') : 'Next: Submit Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
