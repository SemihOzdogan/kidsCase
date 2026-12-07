export type PromoSlide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
};

export const PROMO_SLIDES: PromoSlide[] = [
  {
    id: 'promo_1',
    eyebrow: 'Finans İşlemleri',
    title: 'Çocuğunun Kliq Yolculuğu Başlasın!',
    description:
      'Harçlığını yönetmeyi ve sorumlu harcama yapmayı güvenli şekilde öğrenebilirsin.',
  },
  {
    id: 'promo_2',
    eyebrow: 'Harcama Kontrolü',
    title: 'Anlık Bildirimlerle Güvende Kal',
    description:
      'Limit aşan işlemlerde hemen onay ver, çocuğunun harcamalarını kolayca yönet.',
  },
  {
    id: 'promo_3',
    eyebrow: 'Yetki ve Limitler',
    title: 'Kart İzinlerini Tek Ekrandan Yönet',
    description:
      'ATM, e-ticaret ve temassız ödemeleri dilediğin gibi açıp kapatabilirsin.',
  },
];
