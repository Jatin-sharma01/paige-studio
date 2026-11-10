/** An invented interior for costume study. No authentic room or event claim. */
export const SalonBackdrop=()=> <g>
  <rect width={1920} height={1080} fill="#d1c4ab"/>
  <path d="M0 100H1920V121H0ZM0 760H1920V784H0Z" fill="#927f61"/>
  <path d="M0 122H1920M0 755H1920" stroke="#ebddbb" strokeWidth={8}/>
  <path d="M170 744V312Q170 145 372 145Q574 145 574 312V744Z" fill="#b1c1bd" stroke="#746d60" strokeWidth={13}/>
  <path d="M187 314H557M190 467H554M191 605H554M372 159V733" stroke="#777b70" strokeWidth={8}/>
  <path d="M162 159Q142 406 115 659L183 666Q234 409 210 163ZM586 157Q605 406 641 661L568 668Q524 410 541 160Z" fill="#8a655d" stroke="#654b47" strokeWidth={5}/>
  <path d="M166 411L202 417M548 415L584 408" stroke="#c6a67a" strokeWidth={11}/>
  {[712,1102,1492].map(x=><path key={x} d={`M${x} 164h296v548h-296Z M${x+13} 178h270v520h-270Z`} fill="#c4b497" stroke="#a4977e" strokeWidth={3}/>)}
  <path d="M0 790H1920V1080H0Z" fill="#a99579"/>
  {[828,895,993].map(y=><path key={y} d={`M0 ${y}H1920`} stroke="#82715d" strokeWidth={3} opacity={.65}/>)}
  {[0,320,640,960,1280,1600,1920].map(x=><path key={x} d={`M${960+(x-960)*.48} 790L${x} 1080`} stroke="#7c6d5b" strokeWidth={2} opacity={.6}/>)}
  <path d="M1325 717Q1570 681 1778 726L1753 765Q1565 798 1337 763Z" fill="#775a43" stroke="#493c32" strokeWidth={5}/>
  <path d="M1363 766Q1385 852 1357 942H1373Q1417 853 1391 771ZM1712 767Q1685 857 1724 943H1741Q1719 845 1739 767Z" fill="#5b4839" stroke="#45392d" strokeWidth={4}/>
  <path d="M1533 724l126-5 39 23-135 7Z" fill="#e5d6b7" stroke="#6a5a43" strokeWidth={3}/>
  <path d="M1562 729l95-3m-85 10l95-3" stroke="#9a886b" strokeWidth={2}/>
</g>;
