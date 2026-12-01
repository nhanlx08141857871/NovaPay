package com.novabank.novapay.data.remote.server;

import com.novabank.novapay.data.dto.EkycSubmitRequestDto;
import com.novabank.novapay.data.dto.EkycSubmitResponseDto;
import com.novabank.novapay.data.dto.EkycUpdatePhotoRequestDto;

import io.reactivex.rxjava3.core.Single;
import retrofit2.http.Body;
import retrofit2.http.POST;

public interface EkycApi {

    @POST("ekyc/submit")
    Single<EkycSubmitResponseDto> submitEkyc(@Body EkycSubmitRequestDto request);

    @POST("ekyc/update-photo")
    Single<EkycSubmitResponseDto> updateEkycPhoto(@Body EkycUpdatePhotoRequestDto request);
}
