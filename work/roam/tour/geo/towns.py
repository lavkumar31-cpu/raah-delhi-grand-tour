# Search centres only (lat, lon in degrees). These do not become geometry.
places="""CP 28.6316 77.2167
Panipat 29.390 76.971
Ambala 30.345 76.829
Ludhiana 30.895 75.907
Jalandhar 31.313 75.616
Pathankot 32.267 75.658
Jammu 32.718 74.856
Srinagar 34.044 74.809
Tangmarg 34.059 74.426
Gulmarg 34.050 74.383
Chandigarh 30.688 76.770
Kiratpur 31.180 76.570
Bilaspur 31.335 76.756
Mandi 31.707 76.934
Kullu 31.957 77.122
Manali 32.245461 77.187293
Kothi 32.314413 77.185743
Gulaba 32.32231 77.200976
Marhi 32.349271 77.218262
Rohtang 32.371003 77.246269
Atal 32.365 77.14
Sissu 32.480 77.126
Keylong 32.572 77.028
Jispa 32.640 77.186
Sarchu 32.908 77.584
Pang 33.110 77.586
Tanglang 33.509 77.772
Upshi 33.823 77.815
Leh 34.157 77.577
Karu 33.913 77.740
ChangLa 34.047 77.930
Durbuk 34.106 78.134
Tangtse 34.030 78.170
Lukung 33.996 78.426
Pangong 33.973 78.430
Meerut 28.972 77.658
Haridwar 29.935 78.148
Rishikesh 30.095 78.280
Devprayag 30.146 78.598
Rudraprayag 30.284 78.981
Karnaprayag 30.262 79.217
Joshimath 30.555 79.564
Govindghat 30.618 79.558
Badrinath 30.741 79.493
Mathura 27.484 77.653
Agra 27.178 77.972
Etawah 26.778 79.026
Kanpur 26.430 80.336
Prayagraj 25.473 81.847
Varanasi 25.342 82.954
Buxar 25.560 83.982
Arrah 25.564 84.662
Patna 25.610 85.138
Gurugram 28.464 77.044
Neemrana 27.973 76.389
Behror 27.886 76.282
Kotputli 27.703 76.199
Shahpura 27.386 75.955
Kukas 27.029 75.894
Jaipur 26.919 75.818
Amer 26.990 75.858
Fort 26.986 75.854
Rohtak 28.889 76.612
Hisar 29.154 75.717
Churu 28.292 74.954
Bikaner 28.017 73.287
Phalodi 27.134 72.363
Pokhran 26.922 71.924
Jaisalmer 26.912 70.913
Kanoi 26.86 70.595
Sam 26.83 70.531
Udaipur 24.579 73.717
Ahmedabad 23.029 72.646
Surat 21.193 72.952
Pune 18.514 73.799
Kolhapur 16.700 74.272
Belagavi 15.866 74.524
Margao 15.275 73.970
Palolem 15.010 74.024
Gwalior 26.220 78.226
Jhansi 25.428 78.529
Sagar 23.829 78.708
Nagpur 21.120 79.007
Hyderabad 17.42 78.454
Bengaluru 13.022 77.606
Salem 11.655 78.125
Dindigul 10.373 77.941
Theni 10.009 77.471
Munnar 10.088 77.061"""
towns={k:(float(a),float(b)) for k,a,b in (s.split() for s in places.splitlines())}
hill="CP Panipat Ambala Chandigarh Kiratpur Bilaspur Mandi Kullu Manali"
leh=hill+" Atal Sissu Keylong Jispa Sarchu Pang Tanglang Upshi Leh"
pink="CP Gurugram Neemrana Behror Kotputli Shahpura Kukas"
paths={6:"CP Panipat Ambala Ludhiana Jalandhar Pathankot Jammu Srinagar Tangmarg Gulmarg",
9:hill,3:hill+" Kothi Gulaba Marhi Rohtang",8:leh,0:leh+" Karu ChangLa Durbuk Tangtse Lukung Pangong",
7:"CP Meerut Haridwar Rishikesh Devprayag Rudraprayag Karnaprayag Joshimath Govindghat Badrinath",
10:"CP Mathura Agra Etawah Kanpur Prayagraj Varanasi Buxar Arrah Patna",11:pink+" Jaipur",2:pink+" Amer Fort",
5:"CP Rohtak Hisar Churu Bikaner Phalodi Pokhran Jaisalmer Kanoi Sam",
1:pink+" Jaipur Udaipur Ahmedabad Surat Pune Kolhapur Belagavi Margao Palolem",
4:"CP Mathura Agra Gwalior Jhansi Sagar Nagpur Hyderabad Bengaluru Salem Dindigul Theni Munnar"}
