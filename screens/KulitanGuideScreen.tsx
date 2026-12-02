import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, Dimensions, Image, Modal } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { kulitanSyllables } from '../data/kulitanData';
import { getKulitanExemplar } from '../data/kulitanDatasetExemplars';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useQuest } from '../context/QuestContext';
import KulitanGlyph from '../components/KulitanGlyph';
import { BackgroundImages } from '../constants/backgrounds';
import HeritageCornerOrnament from '../components/HeritageCornerOrnament';
import HeritageDividerOrnament from '../components/HeritageDividerOrnament';

const { width } = Dimensions.get('window');

type KulitanGuideScreenProps = {
  navigation: StackNavigationProp<any, any>;
  route?: RouteProp<any, any>;
};

type TabType = 'app_guide' | 'rules' | 'sandbox' | 'history' | 'syllabary';
type GridFilterType = 'all' | 'roots' | 'vowel_i' | 'vowel_u' | 'coda';

export default function KulitanGuideScreen({ navigation, route }: KulitanGuideScreenProps) {
  const { user } = useAuth();
  const initialTabParam = route?.params?.initialTab as TabType | undefined;
  const [activeTab, setActiveTab] = useState<TabType>(
    initialTabParam ?? (!user ? 'app_guide' : 'rules')
  );
  const [sandboxRoot, setSandboxRoot] = useState('ka');
  const [sandboxVowel, setSandboxVowel] = useState<'a' | 'i' | 'u'>('a');
  const [gridFilter, setGridFilter] = useState<GridFilterType>('all');
  const [selectedCardSyllable, setSelectedCardSyllable] = useState<any | null>(null);

  const { language } = useLanguage();
  const quest = useQuest();

  const pickLang = (en: string, ph: string, kpm: string) =>
    language === 'KPM' ? kpm : language === 'PH' ? ph : en;

  useEffect(() => {
    if (route?.params?.initialTab) {
      setActiveTab(route.params.initialTab as TabType);
    }
  }, [route?.params?.initialTab]);

  useEffect(() => {
    try {
      quest?.recordQuestAction?.('guide');
    } catch (e) {
      // Safe guard for guest users
    }
  }, []);

  const getFilteredSyllables = () => {
    switch (gridFilter) {
      case 'roots':
        return kulitanSyllables.filter(s => 
          s.latin === 'a' || s.latin === 'i' || s.latin === 'u' || 
          (s.latin.length === 2 && s.latin.endsWith('a')) || 
          s.latin === 'nga'
        );
      case 'vowel_i':
        return kulitanSyllables.filter(s => s.latin.endsWith('i') && s.latin !== 'i');
      case 'vowel_u':
        return kulitanSyllables.filter(s => s.latin.endsWith('u') && s.latin !== 'u');
      case 'coda':
        return kulitanSyllables.filter(s => s.latin.endsWith('ang'));
      default:
        return kulitanSyllables;
    }
  };

  const displayedSyllables = getFilteredSyllables();

  const getModifiedSyllable = () => {
    if (sandboxRoot === 'a') return sandboxVowel === 'i' ? 'i' : sandboxVowel === 'u' ? 'u' : 'a';
    const rootChar = sandboxRoot.replace(/[aiu]/g, '');
    return `${rootChar}${sandboxVowel}`;
  };

  const currentModified = getModifiedSyllable();
  const sandboxExemplar = getKulitanExemplar(currentModified);

  return (
    <View style={styles.container}>
      {/* AUTHENTIC UNIFIED HERITAGE BACKGROUND */}
      <Image 
        source={BackgroundImages.heritageUnified} 
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} 
        resizeMode="cover" 
      />

      {/* TOP ORNAMENTAL ACCENT LINE MATCHING MOCKUP */}
      <HeritageDividerOrnament style={{ marginTop: Platform.OS === 'ios' ? 44 : 28, marginBottom: 4 }} />

      {/* MODERN E-SUBLI UNIFIED HEADER */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton} 
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
        </TouchableOpacity>
        
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerPillTag}>
            <Ionicons name="sparkles" size={11} color="#D1582D" style={{ marginRight: 6 }} />
            <Text style={styles.headerSubtitle}>
              {activeTab === 'app_guide'
                ? pickLang('HOW TO USE E-SUBLI', 'PAANO GAMITIN ANG E-SUBLI', 'MAKANANU GAMITAN ING E-SUBLI')
                : pickLang('KULITAN GUIDE & HISTORY', 'GABAY SA KULITAN', 'GIYA KING KULITAN')}
            </Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.guideBadgeIcon} 
          onPress={() => {
            if (Platform.OS !== 'web') Haptics.selectionAsync();
            setActiveTab(activeTab === 'app_guide' ? 'rules' : 'app_guide');
          }}
          activeOpacity={0.75}
        >
          <Ionicons name={activeTab === 'app_guide' ? 'book' : 'compass'} size={20} color="#D1582D" />
        </TouchableOpacity>
      </View>

      {/* LIQUID FROSTED TAB SELECTOR */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {[
            { id: 'app_guide', labelEn: 'App Guide', labelPh: 'Gabay sa App', labelKpm: 'Giya king App', icon: 'compass' },
            { id: 'rules', labelEn: 'Writing Rules', labelPh: 'Mga Panuntunan', labelKpm: 'Tuntunan', icon: 'book' },
            { id: 'sandbox', labelEn: 'Garlit Sandbox', labelPh: 'Garlit Simulator', labelKpm: 'Garlit Lab', icon: 'sparkles' },
            { id: 'history', labelEn: 'History & Roots', labelPh: 'Kasaysayan', labelKpm: 'Amlat', icon: 'time' },
            { id: 'syllabary', labelEn: 'Syllabary Grid', labelPh: 'Talaan ng Titik', labelKpm: 'Listaan Titik', icon: 'grid' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.selectionAsync();
                  setActiveTab(tab.id as TabType);
                }}
                activeOpacity={0.75}
              >
                {isActive ? (
                  <View style={styles.tabGradientActive}>
                    <Ionicons name={tab.icon as any} size={14} color="#FFFFFF" />
                    <Text style={styles.tabBtnTextActive}>
                      {pickLang(tab.labelEn, tab.labelPh, tab.labelKpm)}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.tabInnerInactive}>
                    <Ionicons name={tab.icon as any} size={14} color="#8C7A6B" />
                    <Text style={styles.tabBtnText}>
                      {pickLang(tab.labelEn, tab.labelPh, tab.labelKpm)}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView 
        style={styles.scrollArea} 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        
        {/* ========================================================= */}
        {/* TAB 0: HOW TO USE THE E-SUBLI APP (WELCOME APP GUIDE)     */}
        {/* ========================================================= */}
        {activeTab === 'app_guide' && (
          <View style={styles.tabContentGroup}>
            
            {/* Hero Walkthrough Card */}
            <LinearGradient
              colors={['#0F172A', '#1E293B']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.appGuideHeroCard}
            >
              <View style={styles.appGuideHeroBadge}>
                <Ionicons name="sparkles" size={11} color="#FBBF24" />
                <Text style={styles.appGuideHeroBadgeText}>
                  {pickLang('USER WALKTHROUGH', 'GABAY SA PAGGAMIT', 'GIYA KING PAMAGGAMIT')}
                </Text>
              </View>
              <Text style={styles.appGuideHeroTitle}>
                {pickLang(
                  'How to Use E-Subli',
                  'Paano Gamitin ang E-Subli',
                  'Makananu yang Gamitan ing E-Subli'
                )}
              </Text>
              <Text style={styles.appGuideHeroDesc}>
                {pickLang(
                  'Your complete guide to learning, writing, scanning, and battling with Sulat Kapampangan (Kulitan).',
                  'Kumpletong gabay sa pag-aaral, pagsulat, pag-scan, at pakikipaglaban gamit ang Sulat Kapampangan (Kulitan).',
                  'Kumpletung giya king pamagaral, pamanyulat, pama-scan, at pamilaban gamit ing Sulat Kapampangan (Kulitan).'
                )}
              </Text>

              <View style={styles.appGuideStepPillsRow}>
                {[
                  { num: '1', label: pickLang('Learn', 'Matuto', 'Magaral') },
                  { num: '2', label: pickLang('Practice', 'Magsanay', 'Magsane') },
                  { num: '3', label: pickLang('Battle', 'Lumaban', 'Lumaban') },
                ].map((pill) => (
                  <View key={pill.num} style={styles.appGuideStepPill}>
                    <View style={styles.appGuideStepPillNum}>
                      <Text style={styles.appGuideStepPillNumText}>{pill.num}</Text>
                    </View>
                    <Text style={styles.appGuideStepPillLabel}>{pill.label}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>

            {/* Guide Step Cards */}
            {[
              {
                step: 'STEP 01 • WELCOME & ACCOUNT',
                title: pickLang(
                  'Choose Language & Sign In',
                  'Pumili ng Wika at Mag-login',
                  'Mamili kang Amanu at Mag-login'
                ),
                icon: 'person-add-outline',
                iconColor: '#D1582D',
                iconBg: '#FFF1EE',
                desc: pickLang(
                  'On the Welcome Page, select EN (English), PH (Tagalog), or KPM (Kapampangan). Tap "START JOURNEY" to log in with Email or Google so your XP, Levels, Streaks, and Rank Points are saved.',
                  'Sa Welcome Page, pumili ng EN, PH, o KPM. Pindutin ang "SIMULAN ANG PAGLALAKBAY" para mag-login gamit ang Email o Google upang ma-save ang iyong XP, Antas, at Streak.',
                  'King Welcome Page, mamili kang EN, PH, o KPM. Pindutan ing "UMPISAN ING PAMAGLAKBE" bang mag-login gamit ing Email o Google para ma-save ing kekang XP at Antas.'
                ),
                tips: [
                  pickLang('Switch languages anytime on Welcome, Login, or Home.', 'Maaaring magpalit ng wika kahit kailan.', 'Malyaring manalili amanu kapilan man.'),
                  pickLang('Tap "Create Account" on Login if you are a new scholar.', 'Pindutin ang "Gumawa ng Account" kung bago ka pa lang.', 'Pindutan ing "Gawa Account" nung bayu ka pa mu.'),
                ],
              },
              {
                step: 'STEP 02 • HOME DASHBOARD',
                title: pickLang(
                  'Daily Quests & Syllable Spotlight',
                  'Pang-araw-araw na Misyon at Titik',
                  'Aldo-aldong Misyun at Titik'
                ),
                icon: 'home-outline',
                iconColor: '#D97706',
                iconBg: '#FEF3C7',
                desc: pickLang(
                  'Your Home dashboard tracks your Scholar Level (100 XP per level), daily streak, and active Daily Quest. Complete quests and tap CLAIM for bonus XP, or tap Syllable Spotlight for +25 XP practice.',
                  'Makikita sa Home ang iyong Antas (100 XP bawat antas), streak, at Daily Quest. Tapusin ang misyon at pindutin ang KUNIN para sa bonus XP, o subukan ang Titik ng Araw (+25 XP).',
                  'Akit me king Bale ing kekang Antas (100 XP balang antas), streak, at Daily Quest. Yarian me ing misyun at pindutan ing CLAIM para king dagdag XP.'
                ),
                tips: [
                  pickLang('Every 100 XP levels up your Scholar rank.', 'Bawat 100 XP ay magpapataas ng iyong Antas.', 'Balang 100 XP mitas ya ing kekang Antas.'),
                  pickLang('Check your Rank Points (RP) and Friends right from the top bar.', 'Tingnan ang iyong RP at mga Kaibigan sa itaas na bahagi.', 'Lawen ing RP at Kakaluguran king babo.'),
                ],
              },
              {
                step: 'STEP 03 • LEARN TAB',
                title: pickLang(
                  'Read Hub, Write & Trace, and Guide',
                  'Read Hub, Magsulat, at Gabay',
                  'Read Hub, Sumulat, at Giya'
                ),
                icon: 'book-outline',
                iconColor: '#B83814',
                iconBg: '#FFF1EE',
                desc: pickLang(
                  'Tap the Learn icon in the bottom navigation bar to choose your study path: master flashcards in Read Hub (+5 XP per card), draw characters in Write & Trace with a 3-star grader, or study Kulitan rules here.',
                  'Pindutin ang Learn sa ibaba: mag-aral gamit ang flashcards sa Read Hub (+5 XP), magsanay magsulat sa Write & Trace, o basahin ang mga panuntunan ng Kulitan dito.',
                  'Pindutan ing Learn king lalam: magaral gamit ing flashcards king Read Hub (+5 XP), sumulat king Write & Trace, o basan ing tuntunan ning Kulitan keni.'
                ),
                tips: [
                  pickLang('Turn on Practice Mode in Read Hub for spaced repetition.', 'I-on ang Practice Mode sa Read Hub para sa mas mabisang pag-alala.', 'I-on ing Practice Mode king Read Hub para mas mabilis makatanda.'),
                  pickLang('Use Write & Trace Blind Mode to test memory without outlines.', 'Gamitin ang Blind Mode sa Write & Trace upang subukan ang memorya.', 'Gamitan ing Blind Mode king Write & Trace para subukan ing memorya.'),
                ],
              },
              {
                step: 'STEP 04 • AI CAMERA SCANNER',
                title: pickLang(
                  'Scan Kulitan Glyphs Instantly',
                  'I-scan ang mga Titik ng Kulitan',
                  'I-scan la ring Titik Kulitan'
                ),
                icon: 'scan-outline',
                iconColor: '#0284C7',
                iconBg: '#F0F9FF',
                desc: pickLang(
                  'Tap the glowing center Scan button in the bottom dock to open the Camera Scanner. Point at handwritten or printed Kulitan—or upload an image from your gallery—to recognize the syllable and earn XP.',
                  'Pindutin ang gitnang Scan button sa ibaba para buksan ang Camera Scanner. Itutok sa sulat-kamay o naka-print na Kulitan—o mag-upload ng larawan—upang makilala ang pantig.',
                  'Pindutan ing gitnang Scan button king lalam para buklat ing Camera Scanner. Itutuk king sinulat a Kulitan o mag-upload larawan bang kilalanan ing pantig.'
                ),
                tips: [
                  pickLang('Keep the glyph centered inside the viewfinder frame with good lighting.', 'Ilagay sa gitna ng frame ang titik nang may sapat na liwanag.', 'Ilage king libutad ning frame ing titik a maki masalese sala.'),
                ],
              },
              {
                step: 'STEP 05 • BATTLE & ARENA',
                title: pickLang(
                  'Solo Practice & 1v1 Multiplayer',
                  'Solo Practice at 1v1 Labanan',
                  'Solo Practice at 1v1 Labaan'
                ),
                icon: 'trophy-outline',
                iconColor: '#059669',
                iconBg: '#ECFDF5',
                desc: pickLang(
                  'Play Solo Practice offline to build up to 5x streak multipliers, or enter the Multiplayer Lobby to battle online scholars in real-time 1v1 quizzes and climb the Leaderboard.',
                  'Maglaro ng Solo Practice kahit offline para sa 5x streak multiplier, o sumali sa Multiplayer Lobby para sa 1v1 quiz laban sa ibang manlalaro at umakyat sa Leaderboard.',
                  'Mamyalung Solo Practice para king 5x streak multiplier, o makiabe king Multiplayer Lobby para king 1v1 quiz at mitas king Leaderboard.'
                ),
                tips: [
                  pickLang('Add friends in the Friends screen to send direct 1v1 duel challenges.', 'Magdagdag ng mga kaibigan upang makapagpadala ng 1v1 hamon.', 'Magdagdag kakaluguran bang makapagparalang 1v1 hamon.'),
                ],
              },
              {
                step: 'STEP 06 • SCHOLAR UTILITIES',
                title: pickLang(
                  'Translator, Phrasebook & Profile',
                  'Tagasalin, Talasalitaan at Profile',
                  'Pamanalin, Talasalitan at Profile'
                ),
                icon: 'language-outline',
                iconColor: '#7C3AED',
                iconBg: '#F5F3FF',
                desc: pickLang(
                  'Convert sentences between Kapampangan, Tagalog, and English in the Translator with Horizontal or Vertical (Tinduk) Kulitan output, and explore 120+ authentic idioms in the Phrasebook.',
                  'Magsalin sa pagitan ng Kapampangan, Tagalog, at English gamit ang Tagasalin na may patayo o pahalang na Kulitan, at tuklasin ang 120+ parirala sa Talasalitaan.',
                  'Magsalin king Kapampangan, Tagalog, at English king Pamanalin a maki patayo o pahalang a Kulitan, at lawan la ring 120+ parirala king Talasalitan.'
                ),
                tips: [
                  pickLang('Tap the copy icon in Phrasebook or Translator to share phrases easily.', 'Pindutin ang copy icon upang madaling makopya ang mga parirala.', 'Pindutan ing copy icon para malagwang makopya ring parirala.'),
                ],
              },
            ].map((item, idx) => (
              <View key={idx} style={styles.card}>
                <HeritageCornerOrnament position="topRight" />
                <View style={styles.cardHeaderRow}>
                  <View style={[styles.cardHeaderIcon, { backgroundColor: item.iconBg }]}>
                    <Ionicons name={item.icon as any} size={18} color={item.iconColor} />
                  </View>
                  <View style={styles.cardTitleCol}>
                    <Text style={[styles.cardSectionBadge, { color: item.iconColor }]}>{item.step}</Text>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                  </View>
                </View>

                <Text style={styles.cardText}>{item.desc}</Text>

                <View style={styles.appGuideTipsBox}>
                  {item.tips.map((tip, tipIdx) => (
                    <View key={tipIdx} style={styles.appGuideTipRow}>
                      <Ionicons name="checkmark-circle" size={14} color={item.iconColor} style={{ marginTop: 2 }} />
                      <Text style={styles.appGuideTipText}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}

            {/* Quick Navigation Inside Guide + Start Journey / Back to Home CTA */}
            <View style={styles.appGuideFooterCard}>
              <Text style={styles.appGuideFooterTitle}>
                {pickLang(
                  'Ready to Explore Kulitan?',
                  'Handa ka na bang matuto ng Kulitan?',
                  'Makasadya na ka bang magaral Kulitan?'
                )}
              </Text>
              <Text style={styles.appGuideFooterSub}>
                {pickLang(
                  'Jump directly into the Kulitan script lessons above, or start your scholar journey now.',
                  'Buksan ang mga aralin sa pagsulat ng Kulitan sa itaas, o simulan na ang iyong paglalakbay.',
                  'Buklat la ring aralin king pamanyulat Kulitan king babo, o umpisan ne ing kekang pamaglakbe.'
                )}
              </Text>

              <View style={styles.appGuideQuickTabsRow}>
                <TouchableOpacity
                  style={styles.appGuideQuickTabBtn}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setActiveTab('rules');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="book" size={14} color="#D1582D" />
                  <Text style={styles.appGuideQuickTabText}>
                    {pickLang('Writing Rules', 'Mga Panuntunan', 'Tuntunan')}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.appGuideQuickTabBtn}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setActiveTab('sandbox');
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="sparkles" size={14} color="#D97706" />
                  <Text style={styles.appGuideQuickTabText}>
                    {pickLang('Try Garlit Lab', 'Garlit Simulator', 'Subukan Garlit')}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.sandboxCtaBtn}
                onPress={() => {
                  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                  if (user) {
                    navigation.navigate('Home');
                  } else {
                    navigation.navigate('Login');
                  }
                }}
                activeOpacity={0.88}
              >
                <LinearGradient colors={['#F97316', '#EA580C', '#C2410C']} style={styles.sandboxCtaGradient}>
                  <Ionicons name={user ? 'home' : 'arrow-forward-circle'} size={18} color="#FFFFFF" />
                  <Text style={styles.sandboxCtaBtnText}>
                    {user
                      ? pickLang('Go to Home Dashboard →', 'Pumunta sa Home →', 'Munta king Bale →')
                      : pickLang('Start Journey (Login / Sign Up) →', 'Simulan (Mag-login / Mag-rehistro) →', 'Umpisan (Mag-login / Gawa Account) →')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

          </View>
        )}

        {/* ========================================================= */}
        {/* TAB 1: WRITING RULES                                      */}
        {/* ========================================================= */}
        {activeTab === 'rules' && (
          <View style={styles.tabContentGroup}>
            
            {/* 1. Indû & Anak Concept */}
            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#FFF1EE' }]}>
                  <Ionicons name="git-branch" size={17} color="#D1582D" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={styles.cardSectionBadge}>CONCEPT</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'INDÛ & ANAK SULAT' : 'INDÛ AT ANAK SULAT'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardText}>
                {language === 'EN' 
                  ? 'Kulitan is structured on a familial relationship of "Mother" and "Child" characters:'
                  : 'Ang Kulitan ay nakabatay sa istrukturang pampamilya ng mga titik:'}
              </Text>
              
              <View style={styles.conceptBoxRow}>
                <View style={styles.conceptBox}>
                  <HeritageCornerOrnament position="bottomRight" color="#E8C3B0" size={20} />
                  <View style={styles.conceptPillTag}>
                    <Text style={styles.conceptPillText}>MOTHER</Text>
                  </View>
                  <Text style={styles.conceptBoxTitle}>Indû Sulat</Text>
                  <Text style={styles.conceptBoxDesc}>
                    {language === 'EN' 
                      ? 'Base consonants carrying default "A" vowel (Ka, Ga, Ta, Da, Pa, Ba, Ma, La, Sa).'
                      : 'Mga katinig na may likas na patinig na "A".'}
                  </Text>
                </View>

                <View style={[styles.conceptBox, { borderColor: '#C7D1BF', backgroundColor: '#F8FAF6' }]}>
                  <HeritageCornerOrnament position="bottomRight" color="#C7D1BF" size={20} />
                  <View style={[styles.conceptPillTag, { backgroundColor: '#4B5E40' }]}>
                    <Text style={styles.conceptPillText}>CHILD</Text>
                  </View>
                  <Text style={[styles.conceptBoxTitle, { color: '#3A4F35' }]}>Anak Sulat</Text>
                  <Text style={styles.conceptBoxDesc}>
                    {language === 'EN' 
                      ? 'Standalone vowels (A, I, U) and trailing codas stacked beneath the mother character.'
                      : 'Mga patinig at katinig sa hulihan na nakakabit sa ilalim.'}
                  </Text>
                </View>
              </View>
            </View>

            {/* 2. Tinduk (Vertical Stacking) */}
            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="swap-vertical" size={17} color="#2563EB" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={[styles.cardSectionBadge, { color: '#2563EB' }]}>DIRECTION</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'TINDUK (VERTICAL STACKING)' : 'TINDUK (PAGSASALANSAN)'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardText}>
                {language === 'EN'
                  ? 'Unlike horizontal scripts such as Baybayin or Latin, traditional Kulitan is written vertically from top to bottom (Tinduk), and columns read from right to left.'
                  : 'Hindi tulad ng Baybayin, ang tradisyonal na Kulitan ay isinusulat nang patayo mula itaas pababa (Tinduk), at ang mga kolum ay binabasa mula kanan pakaliwa.'}
              </Text>

              {/* Visual Tinduk Diagram */}
              <View style={styles.tindukDiagramContainer}>
                <View style={styles.tindukColumn}>
                  <View style={styles.tindukGlyphCircle}>
                    <Text style={styles.tindukGlyph}>a</Text>
                  </View>
                  <Ionicons name="arrow-down" size={14} color="#D1582D" />
                  <View style={styles.tindukGlyphCircle}>
                    <Text style={styles.tindukGlyph}>na</Text>
                  </View>
                  <Ionicons name="arrow-down" size={14} color="#D1582D" />
                  <View style={styles.tindukGlyphCircle}>
                    <Text style={styles.tindukGlyph}>ka</Text>
                  </View>
                </View>

                <View style={styles.tindukInfoCol}>
                  <View style={styles.tindukBadge}>
                    <Ionicons name="arrow-down-outline" size={12} color="#D1582D" />
                    <Text style={styles.tindukBadgeText}>
                      {language === 'EN' ? 'Top-to-Bottom Flow' : 'Itaas Pababa'}
                    </Text>
                  </View>
                  <Text style={styles.tindukExampleWord}>A • NA • K</Text>
                  <Text style={styles.tindukExplanation}>
                    {language === 'EN'
                      ? 'Syllables within a word are stacked vertically in columns. Successive lines progress from right to left.'
                      : 'Ang mga pantig sa isang salita ay isinusulat nang patayo. Ang bawat hanay ay binabasa mula kanan pakaliwa.'}
                  </Text>
                </View>
              </View>
            </View>

            {/* 3. The Garlit (Kudlit) Marks */}
            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="sparkles" size={17} color="#D97706" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={[styles.cardSectionBadge, { color: '#D97706' }]}>DIACRITICS</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'THE GARLIT (KUDLIT) SYSTEM' : 'ANG SISTEMA NG GARLIT'}
                  </Text>
                </View>
              </View>
              <Text style={[styles.cardText, { marginBottom: 14 }]}>
                {language === 'EN'
                  ? 'Placing a Garlit diacritic alters the inherent "A" vowel sound of any consonant:'
                  : 'Ang paglalagay ng Garlit ay nagbabago ng likas na patinig na "A":'}
              </Text>

              <View style={styles.kudlitDisplayRow}>
                <View style={styles.kudlitCard}>
                  <View style={styles.kudlitGlyphSquare}>
                    <Text style={styles.kudlitChar}>ki</Text>
                  </View>
                  <View style={[styles.vowelDotPill, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                    <Text style={[styles.vowelDotText, { color: '#1D4ED8' }]}>▲ UPPER</Text>
                  </View>
                  <Text style={styles.kudlitCardTitle}>KI / KE</Text>
                  <Text style={styles.kudlitCardDesc}>{language === 'EN' ? 'Upper Dot (I/E)' : 'Tuldok sa Itaas'}</Text>
                </View>

                <View style={[styles.kudlitCard, { borderColor: '#FED7AA', backgroundColor: '#FFFDFB' }]}>
                  <View style={styles.kudlitGlyphSquare}>
                    <Text style={styles.kudlitChar}>ka</Text>
                  </View>
                  <View style={[styles.vowelDotPill, { backgroundColor: '#FFF1EE', borderColor: '#FFDDD4' }]}>
                    <Text style={[styles.vowelDotText, { color: '#D1582D' }]}>● ROOT</Text>
                  </View>
                  <Text style={styles.kudlitCardTitle}>KA</Text>
                  <Text style={styles.kudlitCardDesc}>{language === 'EN' ? 'Default Root (A)' : 'Likas na Ugat'}</Text>
                </View>

                <View style={styles.kudlitCard}>
                  <View style={styles.kudlitGlyphSquare}>
                    <Text style={styles.kudlitChar}>ku</Text>
                  </View>
                  <View style={[styles.vowelDotPill, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                    <Text style={[styles.vowelDotText, { color: '#B45309' }]}>▼ LOWER</Text>
                  </View>
                  <Text style={styles.kudlitCardTitle}>KU / KO</Text>
                  <Text style={styles.kudlitCardDesc}>{language === 'EN' ? 'Lower Dot (U/O)' : 'Tuldok sa Ibaba'}</Text>
                </View>
              </View>
            </View>

          </View>
        )}

        {/* ========================================================= */}
        {/* TAB 2: INTERACTIVE GARLIT SANDBOX                         */}
        {/* ========================================================= */}
        {activeTab === 'sandbox' && (
          <View style={styles.tabContentGroup}>
            <View style={styles.sandboxCard}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="flask" size={17} color="#D97706" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={[styles.cardSectionBadge, { color: '#D97706' }]}>INTERACTIVE LAB</Text>
                  <Text style={styles.sandboxHeaderTitle}>
                    {language === 'EN' ? 'Garlit Modifier Lab' : 'Garlit Simulator'}
                  </Text>
                </View>
              </View>
              <Text style={styles.sandboxHeaderSubtitle}>
                {language === 'EN' ? 'Select a base consonant and toggle vowel diacritics to witness live transformations:' : 'Pumili ng ugat at baguhin ang patinig:'}
              </Text>

              {/* LIVE GLYPH PREVIEW MEDALLION */}
              <View style={styles.sandboxPreviewContainer}>
                <View style={styles.sandboxMedallion}>
                  <LinearGradient colors={['#0B132B', '#1E293B']} style={styles.sandboxMedallionInner}>
                    <Text style={styles.sandboxKulitanChar}>{currentModified}</Text>
                  </LinearGradient>
                </View>

                <View style={styles.sandboxDetailsCol}>
                  <Text style={styles.sandboxLatinName}>{currentModified.toUpperCase()}</Text>
                  <Text style={styles.sandboxPhoneticText}>/{currentModified}/</Text>
                  <View style={styles.sandboxVowelBadge}>
                    <Ionicons name="sparkles" size={10} color="#D1582D" />
                    <Text style={styles.sandboxVowelBadgeText}>
                      {sandboxVowel === 'a' ? 'Inherent "A" Vowel' : sandboxVowel === 'i' ? 'Upper Garlit (I/E)' : 'Lower Garlit (U/O)'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* ROOT CONSONANT SELECTOR */}
              <Text style={styles.selectorLabel}>{language === 'EN' ? '1. CHOOSE ROOT CONSONANT (INDÛ):' : '1. PUMILI NG UGAT (INDÛ):'}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rootSelectorScroll}>
                {['ka', 'ga', 'nga', 'ta', 'da', 'na', 'pa', 'ba', 'ma', 'ya', 'la', 'wa', 'sa', 'a'].map((root) => {
                  const isSelected = sandboxRoot === root;
                  return (
                    <TouchableOpacity
                      key={root}
                      style={[styles.rootChip, isSelected && styles.rootChipActive]}
                      onPress={() => {
                        if (Platform.OS !== 'web') Haptics.selectionAsync();
                        setSandboxRoot(root);
                      }}
                      activeOpacity={0.75}
                    >
                      <Text style={[styles.rootChipText, isSelected && styles.rootChipTextActive]}>
                        {root.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* VOWEL GARLIT POSITION SELECTOR */}
              <Text style={[styles.selectorLabel, { marginTop: 16 }]}>{language === 'EN' ? '2. APPLY VOWEL GARLIT:' : '2. ILAPAT ANG PATINIG:'}</Text>
              <View style={styles.vowelModifierRow}>
                <TouchableOpacity
                  style={[styles.vowelBtn, sandboxVowel === 'i' && styles.vowelBtnActive]}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setSandboxVowel('i');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons name="chevron-up-circle" size={16} color={sandboxVowel === 'i' ? '#FFFFFF' : '#D1582D'} />
                  <Text style={[styles.vowelBtnText, sandboxVowel === 'i' && styles.vowelBtnTextActive]}>
                    Upper ( -I / -E )
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vowelBtn, sandboxVowel === 'a' && styles.vowelBtnActive]}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setSandboxVowel('a');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons name="remove-circle" size={16} color={sandboxVowel === 'a' ? '#FFFFFF' : '#D1582D'} />
                  <Text style={[styles.vowelBtnText, sandboxVowel === 'a' && styles.vowelBtnTextActive]}>
                    Default ( -A )
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.vowelBtn, sandboxVowel === 'u' && styles.vowelBtnActive]}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setSandboxVowel('u');
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons name="chevron-down-circle" size={16} color={sandboxVowel === 'u' ? '#FFFFFF' : '#D1582D'} />
                  <Text style={[styles.vowelBtnText, sandboxVowel === 'u' && styles.vowelBtnTextActive]}>
                    Lower ( -U / -O )
                  </Text>
                </TouchableOpacity>
              </View>

              {/* AUTHENTIC DATASET EXEMPLAR PREVIEW IN SANDBOX */}
              {sandboxExemplar && (
                <View style={styles.sandboxExemplarCard}>
                  <View style={styles.sandboxExemplarHeader}>
                    <Ionicons name="sparkles" size={13} color="#D1582D" />
                    <Text style={styles.sandboxExemplarTitle}>
                      {language === 'EN' ? `Authentic Calligraphy Card: "${currentModified.toUpperCase()}"` : `Orihinal na Sulat-Kamay: "${currentModified.toUpperCase()}"`}
                    </Text>
                  </View>
                  <View style={styles.sandboxExemplarImageFrame}>
                    <Image source={sandboxExemplar} style={styles.sandboxExemplarImage} resizeMode="contain" />
                  </View>
                </View>
              )}

              {/* PRACTICE CTA */}
              <TouchableOpacity
                style={styles.sandboxCtaBtn}
                onPress={() => {
                  if (user) {
                    navigation.navigate('WriteTrace', { selectedSyllable: currentModified });
                  } else {
                    navigation.navigate('Login');
                  }
                }}
                activeOpacity={0.88}
              >
                <LinearGradient colors={['#D1582D', '#B83814']} style={styles.sandboxCtaGradient}>
                  <MaterialCommunityIcons name={user ? 'draw-pen' : 'login'} size={18} color="#FFFFFF" />
                  <Text style={styles.sandboxCtaBtnText}>
                    {user
                      ? (language === 'EN' ? `Practice "${currentModified.toUpperCase()}" in Studio →` : `Sanayin ang "${currentModified.toUpperCase()}" sa Studio →`)
                      : pickLang('Sign In to Practice in Studio →', 'Mag-login para Magsanay →', 'Mag-login bang Magsane →')}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ========================================================= */}
        {/* TAB 3: HISTORY & ORIGINS                                  */}
        {/* ========================================================= */}
        {activeTab === 'history' && (
          <View style={styles.tabContentGroup}>
            
            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#FFF1EE' }]}>
                  <Ionicons name="compass-outline" size={17} color="#D1582D" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={styles.cardSectionBadge}>CHRONOLOGY</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'ANCIENT AUSTRONESIAN ROOTS' : 'SINAUNANG PINAGMULAN'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardText}>
                {language === 'EN'
                  ? 'Kulitan is descended from the Brahmic family of scripts, evolving through the Kawi (Old Javanese) script across maritime Southeast Asia. Ancient Kapampangans inscribed messages on bamboo, river stones, and palm leaves.'
                  : 'Ang Kulitan ay nagmula sa pamilya ng mga script na Brahmic, na umunlad sa pamamagitan ng Kawi sa Timog-Silangang Asya. Ang mga sinaunang Kapampangan ay sumulat sa kawayan, bato, at dahon.'}
              </Text>
            </View>

            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="document-text-outline" size={17} color="#B45309" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={[styles.cardSectionBadge, { color: '#B45309' }]}>1699 HISTORIC RECORD</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'FRAY ÁLVARO DE BENAVENTE' : 'DOKUMENTASYON NOONG 1699'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardText}>
                {language === 'EN'
                  ? 'In 1699, Spanish Augustinian missionary Fray Álvaro de Benavente documented the orthography and vertical writing system of Sulat Kapampangan in his Arte y Vocabulario de la Lengua Pampanga, preserving this heritage for posterity.'
                  : 'Noong 1699, itinala ng misyonerong Agustinong si Fray Álvaro de Benavente ang ortograpiya at patayong pagsulat ng Sulat Kapampangan sa kanyang Arte y Vocabulario de la Lengua Pampanga.'}
              </Text>
            </View>

            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.cardHeaderRow}>
                <View style={[styles.cardHeaderIcon, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="shield-checkmark-outline" size={17} color="#059669" />
                </View>
                <View style={styles.cardTitleCol}>
                  <Text style={[styles.cardSectionBadge, { color: '#059669' }]}>MODERN PRESERVATION</Text>
                  <Text style={styles.cardTitle}>
                    {language === 'EN' ? 'HERITAGE REVIVAL TODAY' : 'PAGPAPANATILI NG PAMANA'}
                  </Text>
                </View>
              </View>
              <Text style={styles.cardText}>
                {language === 'EN'
                  ? 'Today, cultural advocacy groups, scholars, and academic institutions in Pampanga continue to promote Kulitan through calligraphy workshops, educational platforms like E-Subli, and public signage to ensure this writing system thrives for generations to come.'
                  : 'Sa kasalukuyan, patuloy na itinataguyod ng mga kultural na grupo at institusyon sa Pampanga ang Kulitan sa pamamagitan ng mga palihan at digital na aplikasyon tulad ng E-Subli.'}
              </Text>
            </View>

          </View>
        )}

        {/* ========================================================= */}
        {/* TAB 4: COMPLETE SYLLABARY GRID                            */}
        {/* ========================================================= */}
        {activeTab === 'syllabary' && (
          <View style={styles.tabContentGroup}>
            <View style={styles.card}>
              <HeritageCornerOrnament position="topRight" />
              <View style={styles.gridHeaderRow}>
                <View>
                  <Text style={styles.gridSectionTitle}>
                    {language === 'EN' ? 'COMPLETE SYLLABARY' : 'KUMPLETONG TALAAN'}
                  </Text>
                  <Text style={styles.gridSectionDesc}>
                    {language === 'EN' ? `Showing ${displayedSyllables.length} authentic glyphs:` : `Ipinapakita ang ${displayedSyllables.length} na mga titik:`}
                  </Text>
                </View>
                <View style={styles.syllableCountPill}>
                  <Text style={styles.syllableCountText}>{displayedSyllables.length}</Text>
                </View>
              </View>

              {/* GRID FILTER CHIPS */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gridFilterScroll}>
                {[
                  { id: 'all', label: language === 'EN' ? 'All Characters' : 'Lahat' },
                  { id: 'roots', label: language === 'EN' ? '👑 Roots (Indû)' : '👑 Mga Ugat' },
                  { id: 'vowel_i', label: language === 'EN' ? '▲ Upper (-I / -E)' : '▲ Itaas (-I/-E)' },
                  { id: 'vowel_u', label: language === 'EN' ? '▼ Lower (-U / -O)' : '▼ Ibaba (-U/-O)' },
                  { id: 'coda', label: language === 'EN' ? '💫 Nasal (-NG)' : '💫 May -NG' },
                ].map((filt) => {
                  const isActive = gridFilter === filt.id;
                  return (
                    <TouchableOpacity
                      key={filt.id}
                      style={[styles.gridFilterChip, isActive && styles.gridFilterChipActive]}
                      onPress={() => {
                        if (Platform.OS !== 'web') Haptics.selectionAsync();
                        setGridFilter(filt.id as any);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.gridFilterChipText, isActive && styles.gridFilterChipTextActive]}>
                        {filt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* COMPLETE SYLLABARY GRID */}
              <View style={styles.glyphGrid}>
                {displayedSyllables.map((char) => {
                  const hasExemplar = Boolean(getKulitanExemplar(char.latin));
                  return (
                    <TouchableOpacity 
                      key={char.id} 
                      style={styles.glyphGridItem}
                      onPress={() => {
                        if (Platform.OS !== 'web') Haptics.selectionAsync();
                        setSelectedCardSyllable(char);
                      }}
                      activeOpacity={0.75}
                    >
                      <View style={styles.glyphBox}>
                        <KulitanGlyph symbol={char.latin} size={34} color="#D1582D" strokeWidth={3.4} />
                        {hasExemplar && (
                          <View style={styles.hasExemplarBadge}>
                            <Ionicons name="sparkles" size={7} color="#D1582D" />
                          </View>
                        )}
                      </View>
                      <Text style={styles.glyphLatinText} numberOfLines={1}>
                        {char.latin.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        )}

      </ScrollView>

      {/* SYLLABLE & AUTHENTIC EXEMPLAR MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={Boolean(selectedCardSyllable)}
        onRequestClose={() => setSelectedCardSyllable(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.detailModalCard}>
            {selectedCardSyllable && (() => {
              const char = selectedCardSyllable;
              const exemplar = getKulitanExemplar(char.latin);
              return (
                <>
                  <View style={styles.modalHeaderRow}>
                    <View style={styles.modalPillBadge}>
                      <Ionicons name="sparkles" size={11} color="#D1582D" />
                      <Text style={styles.modalPillText}>
                        {char.classification ? char.classification.toUpperCase() : 'SULAT KAPAMPANGAN'}
                      </Text>
                    </View>
                    <TouchableOpacity 
                      style={styles.modalCloseBtn}
                      onPress={() => setSelectedCardSyllable(null)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="close" size={20} color="#0F172A" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalLatinTitle}>{char.latin.toUpperCase()}</Text>

                  {/* Authentic Calligraphy Card if available */}
                  {exemplar ? (
                    <View style={styles.modalExemplarFrame}>
                      <Image source={exemplar} style={styles.modalExemplarImg} resizeMode="contain" />
                      <View style={styles.modalExemplarTag}>
                        <Ionicons name="ribbon" size={11} color="#D1582D" />
                        <Text style={styles.modalExemplarTagText}>
                          {language === 'EN' ? 'Archival Handwritten Exemplar' : 'Orihinal na Sulat-Kamay'}
                        </Text>
                      </View>
                    </View>
                  ) : (
                    <View style={styles.modalGlyphOnlyFrame}>
                      <KulitanGlyph symbol={char.latin} size={80} color="#D1582D" strokeWidth={5} />
                    </View>
                  )}

                  {/* Character Pronunciation & Rules */}
                  <View style={styles.modalRuleBox}>
                    <Ionicons name="information-circle-outline" size={16} color="#B45309" style={{ marginTop: 1 }} />
                    <Text style={styles.modalRuleText}>
                      {char.writingRule || (language === 'EN' ? 'Traditional Kapampangan syllable glyph.' : 'Sinaunang titik ng Sulat Kapampangan.')}
                    </Text>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.modalActionButtons}>
                    <TouchableOpacity 
                      style={styles.modalTraceBtn}
                      onPress={() => {
                        const target = char.latin;
                        setSelectedCardSyllable(null);
                        if (user) {
                          navigation.navigate('WriteTrace', { selectedSyllable: target });
                        } else {
                          navigation.navigate('Login');
                        }
                      }}
                      activeOpacity={0.85}
                    >
                      <LinearGradient colors={['#D1582D', '#B83814']} style={styles.modalTraceGradient}>
                        <MaterialCommunityIcons name={user ? 'draw-pen' : 'login'} size={17} color="#FFF" style={{ marginRight: 6 }} />
                        <Text style={styles.modalTraceBtnText}>
                          {user
                            ? (language === 'EN' ? `Practice Tracing "${char.latin.toUpperCase()}"` : `Sanayin ang Pagsulat`)
                            : pickLang('Sign In to Practice Tracing', 'Mag-login para Magsulat', 'Mag-login bang Sumulat')}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              );
            })()}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEDEC8',
    overflow: 'hidden',
  },
  watermarkContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  watermarkGlyph: {
    position: 'absolute',
    fontFamily: 'Kulitan',
    fontSize: 160,
    color: 'rgba(209, 88, 45, 0.04)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 4 : 2,
    paddingHorizontal: 20,
    paddingBottom: 10,
    zIndex: 10,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerPillTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1EE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  headerSubtitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: '#D1582D',
    letterSpacing: 1.1,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins_700Bold',
    color: '#0F172A',
  },
  guideBadgeIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFF1EE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  tabsContainer: {
    marginBottom: 10,
  },
  tabsScroll: {
    paddingHorizontal: 20,
    gap: 8,
  },
  tabBtn: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  tabBtnActive: {
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  tabGradientActive: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    gap: 6,
  },
  tabInnerInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
  },
  tabBtnText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 12,
    color: '#64748B',
  },
  tabBtnTextActive: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#FFFFFF',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120, // ample space above persistent bottom bar!
    paddingTop: 4,
  },
  tabContentGroup: {
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  cardHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(209, 88, 45, 0.15)',
  },
  cardTitleCol: {
    flex: 1,
  },
  cardSectionBadge: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 8,
    color: '#D1582D',
    letterSpacing: 1,
  },
  cardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
    color: '#0F172A',
  },
  cardText: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 13,
    color: '#475569',
    lineHeight: 20,
  },
  conceptBoxRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  conceptBox: {
    flex: 1,
    backgroundColor: '#FFFDFB',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
  },
  conceptPillTag: {
    backgroundColor: '#D1582D',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  conceptPillText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 7.5,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  conceptBoxTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: '#D1582D',
    marginBottom: 4,
  },
  conceptBoxDesc: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
  },
  tindukDiagramContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFDFB',
    borderRadius: 20,
    padding: 16,
    marginTop: 14,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    gap: 16,
    alignItems: 'center',
  },
  tindukColumn: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#EDE3D8',
  },
  tindukGlyphCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF1EE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tindukGlyph: {
    fontFamily: 'Kulitan',
    fontSize: 22,
    color: '#D1582D',
  },
  tindukInfoCol: {
    flex: 1,
  },
  tindukBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  tindukBadgeText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: '#D1582D',
  },
  tindukExampleWord: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 4,
  },
  tindukExplanation: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 17,
  },
  kudlitDisplayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  kudlitCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  kudlitGlyphSquare: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#FAF5EE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EDE3D8',
  },
  kudlitChar: {
    fontFamily: 'Kulitan',
    fontSize: 30,
    color: '#D1582D',
  },
  vowelDotPill: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
    marginBottom: 6,
  },
  vowelDotText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 7.5,
    letterSpacing: 0.5,
  },
  kudlitCardTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 12,
    color: '#0F172A',
  },
  kudlitCardDesc: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 9.5,
    color: '#8C7E72',
    textAlign: 'center',
  },
  sandboxCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sandboxHeaderTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: '#0F172A',
  },
  sandboxHeaderSubtitle: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
    lineHeight: 18,
  },
  sandboxPreviewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFDFB',
    padding: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    marginBottom: 18,
    gap: 16,
  },
  sandboxMedallion: {
    width: 84,
    height: 84,
    borderRadius: 42,
    padding: 3.5,
    backgroundColor: '#F59E0B',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  sandboxMedallionInner: {
    flex: 1,
    borderRadius: 38.5,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FDE68A',
  },
  sandboxKulitanChar: {
    fontFamily: 'Kulitan',
    fontSize: 44,
    color: '#FBBF24',
  },
  sandboxDetailsCol: {
    flex: 1,
  },
  sandboxLatinName: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 28,
    color: '#0F172A',
    lineHeight: 32,
  },
  sandboxPhoneticText: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#64748B',
    marginBottom: 6,
  },
  sandboxVowelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1EE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#FED7AA',
    gap: 4,
  },
  sandboxVowelBadgeText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9.5,
    color: '#C2410C',
  },
  selectorLabel: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9.5,
    color: '#D1582D',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  rootSelectorScroll: {
    gap: 7,
    paddingBottom: 4,
  },
  rootChip: {
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
  },
  rootChipActive: {
    backgroundColor: '#D1582D',
    borderColor: '#B83814',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  rootChipText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11.5,
    color: '#64748B',
  },
  rootChipTextActive: {
    color: '#FFFFFF',
  },
  vowelModifierRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  vowelBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFB',
    paddingVertical: 11,
    borderRadius: 14,
    gap: 5,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
  },
  vowelBtnActive: {
    backgroundColor: '#D1582D',
    borderColor: '#B83814',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  vowelBtnText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 10,
    color: '#D1582D',
  },
  vowelBtnTextActive: {
    color: '#FFFFFF',
  },
  sandboxCtaBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  sandboxCtaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
  },
  sandboxCtaBtnText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
  gridHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  gridSectionTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 15,
    color: '#0F172A',
  },
  gridSectionDesc: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11.5,
    color: '#64748B',
  },
  syllableCountPill: {
    backgroundColor: '#FFF1EE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  syllableCountText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11.5,
    color: '#D1582D',
  },
  gridFilterScroll: {
    gap: 7,
    paddingBottom: 14,
    marginTop: 4,
  },
  gridFilterChip: {
    backgroundColor: '#FAF5EE',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#EDE3D8',
  },
  gridFilterChipActive: {
    backgroundColor: '#D1582D',
    borderColor: '#B83814',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  gridFilterChipText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#64748B',
  },
  gridFilterChipTextActive: {
    color: '#FFFFFF',
  },
  glyphGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  glyphGridItem: {
    width: '22%',
    alignItems: 'center',
    marginBottom: 10,
  },
  glyphBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: '#FFFDFB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    marginBottom: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1.5,
  },
  glyphLatinText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11.5,
    color: '#0F172A',
    textAlign: 'center',
  },
  hasExemplarBadge: {
    position: 'absolute',
    top: 3,
    right: 3,
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    padding: 2,
    borderWidth: 0.5,
    borderColor: '#FED7AA',
  },
  // Sandbox Exemplar Preview Card
  sandboxExemplarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sandboxExemplarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    justifyContent: 'center',
  },
  sandboxExemplarTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#D1582D',
  },
  sandboxExemplarImageFrame: {
    width: '100%',
    height: 140,
    backgroundColor: '#FAF5EE',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sandboxExemplarImage: {
    width: '90%',
    height: '90%',
  },
  // Syllable Detail Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  detailModalCard: {
    backgroundColor: '#FAF5EE',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2DACF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
  },
  modalPillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  modalPillText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 9,
    color: '#B45309',
    letterSpacing: 0.6,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EAE1D5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalLatinTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 26,
    color: '#0F172A',
    marginBottom: 10,
  },
  modalExemplarFrame: {
    width: '100%',
    height: 190,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalExemplarImg: {
    width: '88%',
    height: '80%',
  },
  modalExemplarTag: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF7ED',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
    gap: 4,
    borderTopWidth: 1,
    borderTopColor: '#FED7AA',
  },
  modalExemplarTagText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 9,
    color: '#D1582D',
  },
  modalGlyphOnlyFrame: {
    width: '100%',
    height: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  modalRuleBox: {
    flexDirection: 'row',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  modalRuleText: {
    flex: 1,
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#92400E',
    lineHeight: 16,
  },
  modalActionButtons: {
    width: '100%',
  },
  modalTraceBtn: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalTraceGradient: {
    flexDirection: 'row',
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTraceBtnText: {
    color: '#FFFFFF',
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  // App Guide Tab Styles
  appGuideHeroCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(251, 191, 36, 0.35)',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 5,
  },
  appGuideHeroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(251, 191, 36, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(251, 191, 36, 0.3)',
    gap: 5,
    marginBottom: 10,
  },
  appGuideHeroBadgeText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 9,
    color: '#FBBF24',
    letterSpacing: 1.2,
  },
  appGuideHeroTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#FFFFFF',
    marginBottom: 6,
  },
  appGuideHeroDesc: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12.5,
    color: '#CBD5E1',
    lineHeight: 19,
    marginBottom: 14,
  },
  appGuideStepPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  appGuideStepPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    gap: 6,
  },
  appGuideStepPillNum: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#D1582D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  appGuideStepPillNumText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 10,
    color: '#FFFFFF',
  },
  appGuideStepPillLabel: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11,
    color: '#FDE68A',
  },
  appGuideTipsBox: {
    marginTop: 12,
    backgroundColor: '#FAF5EE',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#EDE3D8',
    gap: 8,
  },
  appGuideTipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  appGuideTipText: {
    flex: 1,
    fontFamily: 'Poppins_500Medium',
    fontSize: 11.5,
    color: '#334155',
    lineHeight: 17,
  },
  appGuideFooterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    shadowColor: '#D1582D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  appGuideFooterTitle: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 4,
  },
  appGuideFooterSub: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 14,
  },
  appGuideQuickTabsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  appGuideQuickTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFB',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FED7AA',
    gap: 6,
  },
  appGuideQuickTabText: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: 11.5,
    color: '#0F172A',
  },
});
