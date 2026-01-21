export function WorldMapPixel() {
  return (
    <svg className="w-full h-full" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet">
      {/* Deep Ocean Background with texture */}
      <defs>
        {/* Fine pixel grid for retro aesthetic */}
        <pattern id="pixelGrid" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="4" fill="none"/>
          <path d="M 0 0 L 4 0 L 4 4 L 0 4 Z" fill="none" stroke="#1a1a1a" strokeWidth="0.25" opacity="0.2"/>
        </pattern>
        
        {/* Ocean depth gradient */}
        <radialGradient id="oceanDepth" cx="50%" cy="50%" r="65%">
          <stop offset="0%" style={{ stopColor: '#0f0f0f', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#050505', stopOpacity: 1 }} />
        </radialGradient>
        
        {/* Subtle texture noise pattern */}
        <pattern id="noise" width="100" height="100" patternUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="#0a0a0a"/>
          <circle cx="12" cy="23" r="0.5" fill="#1a1a1a" opacity="0.3"/>
          <circle cx="67" cy="45" r="0.5" fill="#1a1a1a" opacity="0.2"/>
          <circle cx="34" cy="78" r="0.5" fill="#1a1a1a" opacity="0.25"/>
          <circle cx="89" cy="12" r="0.5" fill="#1a1a1a" opacity="0.3"/>
          <circle cx="45" cy="56" r="0.5" fill="#1a1a1a" opacity="0.2"/>
        </pattern>
        
        {/* Land shadow for depth */}
        <filter id="landShadow">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/>
          <feOffset dx="0.5" dy="0.5" result="offsetblur"/>
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.4"/>
          </feComponentTransfer>
          <feMerge>
            <feMergeNode/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      {/* Multi-layer ocean background */}
      <rect width="1000" height="500" fill="#0a0908" />
      <rect width="1000" height="500" fill="url(#oceanDepth)" />
      <rect width="1000" height="500" fill="url(#noise)" opacity="0.4"/>
      <rect width="1000" height="500" fill="url(#pixelGrid)" />
      
      {/* Landmasses with accurate Mercator positioning */}
      <g filter="url(#landShadow)">
        
        {/* NORTH AMERICA */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          
          {/* Alaska - around x=50-100, y=50-70 */}
          <rect x="45" y="55" width="8" height="6" />
          <rect x="53" y="57" width="10" height="7" />
          <rect x="63" y="55" width="12" height="8" />
          <rect x="75" y="58" width="14" height="9" />
          <rect x="89" y="60" width="11" height="7" />
          
          {/* Canada - x=60-230, y=50-90 */}
          <rect x="100" y="48" width="15" height="8" />
          <rect x="115" y="46" width="20" height="9" />
          <rect x="135" y="44" width="25" height="10" />
          <rect x="160" y="45" width="28" height="12" />
          <rect x="188" y="47" width="25" height="11" />
          <rect x="213" y="50" width="20" height="9" />
          
          <rect x="85" y="58" width="25" height="15" />
          <rect x="110" y="55" width="30" height="18" />
          <rect x="140" y="54" width="35" height="20" />
          <rect x="175" y="57" width="32" height="18" />
          <rect x="207" y="59" width="28" height="16" />
          <rect x="235" y="62" width="22" height="13" />
          
          <rect x="95" y="73" width="28" height="17" />
          <rect x="123" y="74" width="32" height="19" />
          <rect x="155" y="75" width="35" height="20" />
          <rect x="190" y="77" width="32" height="18" />
          <rect x="222" y="78" width="26" height="15" />
          
          {/* United States - x=140-295, y=75-115 */}
          {/* West Coast (California around x=160-172) */}
          <rect x="140" y="85" width="15" height="12" />
          <rect x="152" y="88" width="12" height="18" />
          <rect x="155" y="93" width="10" height="20" />
          <rect x="158" y="106" width="8" height="14" />
          <rect x="161" y="113" width="7" height="12" />
          
          {/* Western states */}
          <rect x="148" y="90" width="18" height="15" />
          <rect x="166" y="85" width="22" height="20" />
          <rect x="188" y="87" width="25" height="22" />
          <rect x="155" y="105" width="20" height="18" />
          <rect x="175" y="107" width="24" height="20" />
          
          {/* Central states */}
          <rect x="199" y="90" width="26" height="20" />
          <rect x="225" y="92" width="28" height="22" />
          <rect x="199" y="110" width="30" height="18" />
          <rect x="229" y="114" width="25" height="16" />
          
          {/* East Coast (New York around x=294) */}
          <rect x="253" y="85" width="24" height="18" />
          <rect x="277" y="82" width="20" height="16" />
          <rect x="285" y="87" width="15" height="14" />
          <rect x="260" y="103" width="25" height="20" />
          <rect x="285" y="101" width="18" height="18" />
          
          {/* Southeast */}
          <rect x="254" y="116" width="20" height="14" />
          <rect x="274" y="119" width="22" height="12" />
          <rect x="296" y="121" width="10" height="8" />
          
          {/* Mexico - x=168-260, y=122-140 */}
          <rect x="168" y="125" width="18" height="10" />
          <rect x="186" y="128" width="22" height="12" />
          <rect x="208" y="130" width="24" height="13" />
          <rect x="232" y="131" width="20" height="11" />
          <rect x="175" y="135" width="20" height="12" />
          <rect x="195" y="138" width="25" height="10" />
          <rect x="220" y="140" width="22" height="9" />
          
          {/* Central America - x=220-265, y=142-152 */}
          <rect x="220" y="142" width="12" height="6" />
          <rect x="232" y="144" width="14" height="5" />
          <rect x="246" y="145" width="10" height="5" />
          <rect x="256" y="147" width="9" height="5" />
        </g>

        {/* SOUTH AMERICA */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          {/* Colombia/Venezuela - x=260-320, y=150-165 */}
          <rect x="260" y="152" width="16" height="8" />
          <rect x="276" y="154" width="18" height="10" />
          <rect x="294" y="156" width="20" height="11" />
          <rect x="314" y="158" width="16" height="9" />
          
          {/* Brazil - x=270-360, y=165-260 (large) */}
          <rect x="275" y="165" width="22" height="15" />
          <rect x="297" y="167" width="26" height="18" />
          <rect x="323" y="168" width="28" height="20" />
          <rect x="351" y="170" width="22" height="18" />
          
          <rect x="280" y="180" width="28" height="22" />
          <rect x="308" y="185" width="32" height="26" />
          <rect x="340" y="188" width="30" height="24" />
          <rect x="285" y="202" width="32" height="25" />
          <rect x="317" y="211" width="35" height="28" />
          <rect x="290" y="227" width="35" height="26" />
          <rect x="325" y="239" width="32" height="25" />
          <rect x="295" y="253" width="30" height="20" />
          
          {/* Peru/Bolivia - x=265-290, y=180-240 */}
          <rect x="265" y="180" width="15" height="20" />
          <rect x="262" y="200" width="18" height="25" />
          <rect x="260" y="225" width="20" height="28" />
          
          {/* Chile - x=255-280, y=253-380 (long thin strip) */}
          <rect x="270" y="253" width="8" height="25" />
          <rect x="268" y="278" width="9" height="30" />
          <rect x="266" y="308" width="10" height="35" />
          <rect x="264" y="343" width="9" height="30" />
          <rect x="262" y="373" width="8" height="25" />
          
          {/* Argentina - x=280-325, y=253-380 */}
          <rect x="278" y="253" width="18" height="24" />
          <rect x="273" y="277" width="22" height="32" />
          <rect x="270" y="309" width="24" height="36" />
          <rect x="268" y="345" width="22" height="32" />
          <rect x="270" y="377" width="18" height="20" />
        </g>

        {/* EUROPE */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          {/* Iceland - x=447, y=60 */}
          <rect x="443" y="58" width="10" height="7" />
          
          {/* Scandinavia - x=455-530, y=45-75 */}
          <rect x="460" y="45" width="12" height="18" />
          <rect x="472" y="48" width="14" height="22" />
          <rect x="486" y="50" width="16" height="24" />
          <rect x="502" y="52" width="18" height="22" />
          <rect x="520" y="55" width="14" height="18" />
          
          {/* UK/Ireland - x=423-440, y=70-85 */}
          <rect x="423" y="74" width="7" height="10" />
          <rect x="430" y="72" width="9" height="12" />
          <rect x="439" y="75" width="6" height="9" />
          
          {/* Western Europe (France, Spain) - x=428-465, y=80-108 */}
          <rect x="430" y="82" width="12" height="10" />
          <rect x="442" y="85" width="15" height="12" />
          <rect x="428" y="92" width="18" height="14" />
          <rect x="446" y="97" width="16" height="11" />
          
          {/* Central Europe (Germany, Poland) - x=465-540, y=75-100 */}
          <rect x="465" y="78" width="20" height="12" />
          <rect x="485" y="80" width="24" height="15" />
          <rect x="509" y="82" width="22" height="14" />
          <rect x="468" y="90" width="25" height="13" />
          <rect x="493" y="95" width="28" height="12" />
          <rect x="521" y="96" width="20" height="11" />
          
          {/* Eastern Europe - x=540-600, y=75-105 */}
          <rect x="531" y="78" width="25" height="14" />
          <rect x="556" y="80" width="28" height="16" />
          <rect x="535" y="92" width="30" height="15" />
          <rect x="565" y="96" width="26" height="13" />
        </g>

        {/* AFRICA */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          {/* North Africa - x=418-580, y=115-145 */}
          <rect x="420" y="118" width="25" height="12" />
          <rect x="445" y="120" width="30" height="13" />
          <rect x="475" y="122" width="32" height="14" />
          <rect x="507" y="124" width="35" height="13" />
          <rect x="542" y="126" width="30" height="12" />
          <rect x="425" y="130" width="28" height="15" />
          <rect x="453" y="133" width="35" height="14" />
          <rect x="488" y="135" width="38" height="13" />
          <rect x="526" y="137" width="32" height="12" />
          
          {/* West/Central Africa - x=418-560, y=145-200 */}
          <rect x="418" y="145" width="22" height="18" />
          <rect x="440" y="148" width="28" height="20" />
          <rect x="468" y="150" width="32" height="22" />
          <rect x="500" y="149" width="30" height="20" />
          <rect x="530" y="148" width="25" height="18" />
          
          <rect x="425" y="163" width="25" height="20" />
          <rect x="450" y="168" width="30" height="22" />
          <rect x="480" y="170" width="32" height="24" />
          <rect x="512" y="172" width="30" height="22" />
          <rect x="542" y="170" width="24" height="20" />
          
          <rect x="430" y="183" width="28" height="18" />
          <rect x="458" y="188" width="32" height="20" />
          <rect x="490" y="192" width="34" height="22" />
          <rect x="524" y="194" width="30" height="20" />
          
          {/* East Africa - x=560-600, y=145-210 */}
          <rect x="555" y="148" width="20" height="22" />
          <rect x="575" y="150" width="22" height="25" />
          <rect x="558" y="170" width="24" height="24" />
          <rect x="582" y="175" width="20" height="22" />
          <rect x="560" y="194" width="25" height="20" />
          
          {/* Southern Africa - x=450-570, y=210-268 */}
          <rect x="458" y="201" width="28" height="20" />
          <rect x="486" y="205" width="32" height="22" />
          <rect x="518" y="208" width="30" height="20" />
          <rect x="465" y="221" width="30" height="22" />
          <rect x="495" y="227" width="34" height="24" />
          <rect x="470" y="243" width="32" height="20" />
          <rect x="475" y="263" width="28" height="12" />
        </g>

        {/* ASIA */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          
          {/* Middle East - x=591-680, y=105-145 (Dubai around x=653) */}
          <rect x="591" y="110" width="22" height="14" />
          <rect x="613" y="112" width="26" height="16" />
          <rect x="639" y="114" width="28" height="15" />
          <rect x="595" y="124" width="28" height="18" />
          <rect x="623" y="128" width="32" height="16" />
          <rect x="655" y="129" width="25" height="14" />
          
          {/* Russia/Northern Asia - x=591-950, y=45-105 (massive) */}
          <rect x="591" y="52" width="30" height="16" />
          <rect x="621" y="48" width="38" height="18" />
          <rect x="659" y="46" width="45" height="20" />
          <rect x="704" y="47" width="50" height="19" />
          <rect x="754" y="49" width="55" height="20" />
          <rect x="809" y="52" width="58" height="18" />
          <rect x="867" y="55" width="50" height="16" />
          <rect x="917" y="58" width="35" height="14" />
          
          <rect x="600" y="68" width="35" height="20" />
          <rect x="635" y="66" width="45" height="22" />
          <rect x="680" y="65" width="52" height="24" />
          <rect x="732" y="67" width="58" height="23" />
          <rect x="790" y="70" width="60" height="22" />
          <rect x="850" y="73" width="55" height="20" />
          <rect x="905" y="75" width="45" height="18" />
          
          <rect x="610" y="88" width="38" height="18" />
          <rect x="648" y="89" width="48" height="20" />
          <rect x="696" y="90" width="54" height="22" />
          <rect x="750" y="93" width="58" height="20" />
          <rect x="808" y="95" width="52" height="18" />
          <rect x="860" y="97" width="45" height="16" />
          
          {/* Central Asia - x=620-710, y=105-130 */}
          <rect x="620" y="108" width="28" height="16" />
          <rect x="648" y="105" width="32" height="18" />
          <rect x="680" y="107" width="30" height="20" />
          
          {/* South Asia/India - x=665-730, y=130-195 */}
          <rect x="670" y="133" width="22" height="14" />
          <rect x="692" y="136" width="26" height="18" />
          <rect x="675" y="147" width="28" height="22" />
          <rect x="703" y="154" width="25" height="24" />
          <rect x="680" y="169" width="26" height="20" />
          <rect x="685" y="189" width="20" height="14" />
          
          {/* Southeast Asia - x=710-760, y=168-210 */}
          <rect x="710" y="170" width="16" height="12" />
          <rect x="726" y="173" width="18" height="14" />
          <rect x="744" y="176" width="14" height="13" />
          <rect x="715" y="182" width="20" height="12" />
          <rect x="735" y="187" width="18" height="11" />
          <rect x="720" y="194" width="16" height="10" />
          <rect x="728" y="200" width="14" height="9" />
          
          {/* China - x=750-870, y=110-180 */}
          <rect x="750" y="113" width="32" height="20" />
          <rect x="782" y="115" width="38" height="24" />
          <rect x="820" y="117" width="40" height="22" />
          <rect x="755" y="133" width="40" height="24" />
          <rect x="795" y="139" width="45" height="28" />
          <rect x="840" y="141" width="38" height="24" />
          <rect x="760" y="157" width="42" height="22" />
          <rect x="802" y="167" width="40" height="18" />
          
          {/* Korea - x=853, y=115-135 */}
          <rect x="850" y="118" width="8" height="15" />
          <rect x="854" y="125" width="6" height="12" />
          
          {/* Japan - x=875-900, y=115-165 */}
          <rect x="878" y="118" width="10" height="20" />
          <rect x="888" y="122" width="8" height="24" />
          <rect x="883" y="138" width="12" height="18" />
          <rect x="880" y="156" width="10" height="12" />
          
          {/* Hong Kong area - x=817, y=141 */}
          {/* (covered in China section above) */}
        </g>

        {/* AUSTRALIA & OCEANIA */}
        <g fill="#1c1917" stroke="#2d2b28" strokeWidth="0.6" opacity="0.95">
          {/* Australia - x=760-920, y=280-365 */}
          <rect x="770" y="285" width="28" height="20" />
          <rect x="798" y="288" width="35" height="24" />
          <rect x="833" y="290" width="38" height="26" />
          <rect x="871" y="292" width="35" height="24" />
          <rect x="775" y="305" width="38" height="26" />
          <rect x="813" y="312" width="42" height="30" />
          <rect x="855" y="316" width="40" height="28" />
          <rect x="780" y="331" width="42" height="28" />
          <rect x="822" y="342" width="45" height="26" />
          <rect x="785" y="359" width="40" height="18" />
          
          {/* New Zealand - x=955-975, y=360-395 */}
          <rect x="958" y="363" width="7" height="12" />
          <rect x="960" y="375" width="8" height="16" />
        </g>
        
      </g>
      
      {/* Atmospheric lighting overlay */}
      <rect width="1000" height="500" fill="url(#oceanDepth)" opacity="0.15" />
      
    </svg>
  );
}
